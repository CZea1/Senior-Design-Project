"""
How this actually works now:

- Send a GET to .../intersection_queue
    - If 404, nothing to process, return
- Send a DELETE to .../intersection_queue/<id>
    - This tells it to take it off the queue so no other workers claim it
    - If this returns False, another worker got to it quicker, return
- Run the AI model, get back AnalysisResult
    - If failed, set status to FAILED
    - If successful, set status to COMPLETED, add analysis result, add processed image
- Send a PUT to .../intersection/<id> with the result
"""

from __future__ import annotations

import os
import time
from dataclasses import dataclass, field
from datetime import datetime, timezone
from enum import Enum
from typing import Optional

import aiofiles
import httpx
from dataclasses_json import LetterCase, config, dataclass_json

from .ai import AnalysisResult
from .images import get_mime

# Converts timestamps between ISO8601 and epoch seconds
TIMESTAMP_FIELD = config(
    decoder=lambda s: datetime.fromisoformat(s).timestamp(),
    encoder=lambda f: datetime.fromtimestamp(f, tz=timezone.utc).isoformat().replace("+00:00", "Z"),
)
OPTIONAL_TIMESTAMP_FIELD = config(
    decoder=lambda s: datetime.fromisoformat(s).timestamp() if s is not None else None,
    encoder=lambda f: datetime.fromtimestamp(f, tz=timezone.utc).isoformat().replace("+00:00", "Z") if f is not None else None,
)


class ProcessStatus(Enum):
    """
    This enum must match
    Backend/AutomationDrone.Backend/AutomationDrone.Core/Models/Intersection.cs
        -> IntersectionProcessStatus
    """

    PENDING = 0
    PROCESSING = 1
    COMPLETED = 2
    FAILED = 3


@dataclass_json(letter_case=LetterCase.CAMEL)  # pyright: ignore[reportArgumentType]
@dataclass
class Intersection:
    """
    API representation of an intersection.
    From:
        Backend/AutomationDrone.Backend/AutomationDrone.Core/Models/Intersection.cs
    """

    intersection_id: int
    flight_data_id: int
    user_id: str
    latitude: float
    longitude: float
    original_image_path: str
    process_status: ProcessStatus

    timestamp: float = field(metadata=TIMESTAMP_FIELD)
    processed_timestamp: Optional[float] = field(metadata=OPTIONAL_TIMESTAMP_FIELD)

    processed_image_path: Optional[str] = None
    analysis_result: Optional[str] = None
    altitude_in_meters: Optional[float] = None


@dataclass_json(letter_case=LetterCase.PASCAL)  # pyright: ignore[reportArgumentType]
@dataclass
class IntersectionUpdateDTO:
    """
    API request DTO for updating an intersection.
    From:
        Backend/AutomationDrone.Backend/AutomationDrone.Core/DTOs/IntersectionDtos.cs
    """

    intersection_id: int
    status: ProcessStatus
    processed_timestamp: Optional[float] = field(metadata=OPTIONAL_TIMESTAMP_FIELD)
    analysis_result: Optional[str] = None


@dataclass_json(letter_case=LetterCase.CAMEL)  # pyright: ignore[reportArgumentType]
@dataclass
class CachedAPIKey:
    """
    Used to cache API keys on the disk.
    """

    key: Optional[str]
    expires_after: Optional[float]


class APIError(Exception):
    pass


class APIClient:
    """
    An HTTP client that interacts with the API.
    """

    def __init__(
        self,
        url: str,
        cognito_endpoint: str,
        client_id: str,
        client_secret: str,
        scope: str,
    ) -> None:
        """
        Initialize a new client.

        Params:
            url: Base URL to send requests to.
            client_id: Client ID for Cognito authentication.
            client_secret: Client secret for Cognito authentication.
            scope: Scope for Cognito authentication.
        """
        self._url = url.rstrip("/")
        self._client = httpx.AsyncClient()

        self._cognito_endpoint = cognito_endpoint
        self._client_id = client_id
        self._client_secret = client_secret
        self._scope = scope

        self._key_expiration: Optional[float] = None
        self._key: Optional[str] = None

    async def _attempt_load_key(self) -> None:
        if os.path.exists(".key"):
            async with aiofiles.open(".key", "r") as f:
                cached = CachedAPIKey.from_json(await f.read())  # pyright: ignore[reportAttributeAccessIssue]
            self._key_expiration = cached.expires_after
            self._key = cached.key
            print("loaded cached key")

    async def _update_key(self) -> None:
        """
        Called before authenticated requests to check if the key is expired,
        and if so, get a new one.
        """
        if self._key is None:
            await self._attempt_load_key()
        if self._key_expiration is None or time.time() > self._key_expiration - 10:
            print("reauthenticating")
            res = await self._client.post(
                f"{self._cognito_endpoint}/oauth2/token",
                data={
                    "grant_type": "client_credentials",
                    "client_id": self._client_id,
                    "client_secret": self._client_secret,
                    "scope": self._scope,
                },
            )
            self._ensure_ok(res)
            data = res.json()
            self._key = data["access_token"]
            self._key_expiration = time.time() + data["expires_in"]

            async with aiofiles.open(".key", "w") as f:
                await f.write(
                    CachedAPIKey(
                        key=self._key, expires_after=self._key_expiration
                    ).to_json()  # pyright: ignore[reportAttributeAccessIssue]
                )

    async def _get_auth_headers(self) -> dict[str, str]:
        """
        Gets authentication headers, updating the key if necessary.
        """
        await self._update_key()
        return {"Authorization": f"Bearer {self._key}"}

    async def close(self) -> None:
        """
        Clean up the client.
        """
        await self._client.aclose()

    async def next_queue(self) -> Optional[Intersection]:
        """
        Gets the next queued task available from the API.

        Returns:
            Next available task
        """
        res = await self._client.get(
            f"{self._url}/api/flights/intersection_queue",
            headers=await self._get_auth_headers(),
        )
        if res.status_code == 404:
            return None
        self._ensure_ok(res)
        data = self._get_content(res)
        return Intersection.from_json(data)  # pyright: ignore[reportAttributeAccessIssue]

    async def remove_from_queue(self, intersection: Intersection) -> bool:
        """
        Removes a task from the queue (marks it as processing).
        The API can deny this if another worker picks up
        the task before we do, so if that happens we should skip
        over this task

        Params:
            intersection: Intersection to remove

        Returns:
            True if successful, False if another worker stole it
        """

        res = await self._client.delete(
            f"{self._url}/api/flights/intersection_queue/{intersection.intersection_id}",
            headers=await self._get_auth_headers(),
        )
        if res.status_code == 400:
            return False
        self._ensure_ok(res)
        return True

    async def complete_processing(
        self, intersection: Intersection, result: AnalysisResult, processed_image: bytes
    ) -> None:
        """
        Uploads a processed intersection to the API.

        Params:
            intersection: Intersection to update
            result: AI processing results
            processed_image: The processed image content
        """
        dto = IntersectionUpdateDTO(
            intersection_id=intersection.intersection_id,
            status=ProcessStatus.COMPLETED,
            processed_timestamp=time.time(),
            analysis_result=result.to_json(),  # pyright: ignore[reportAttributeAccessIssue]
        )
        res = await self._client.put(
            f"{self._url}/api/flights/flightData/{intersection.flight_data_id}/intersections",
            data={
                "intersectionData": f"[{dto.to_json()}]"  # pyright: ignore[reportAttributeAccessIssue]
            },
            files=[
                (
                    "images",
                    (
                        "images",
                        processed_image,
                        get_mime(processed_image),
                    ),
                ),
            ],
            headers=await self._get_auth_headers(),
        )
        self._ensure_ok(res)

    async def fail_processing(self, intersection: Intersection) -> None:
        """
        Tells the API we failed to process an intersection.

        Params:
            intersection: Intersection to update
        """
        dto = IntersectionUpdateDTO(
            intersection_id=intersection.intersection_id,
            status=ProcessStatus.FAILED,
            processed_timestamp=None,
            analysis_result=None,
        )
        res = await self._client.put(
            f"{self._url}/api/flights/flightData/{intersection.flight_data_id}/intersections",
            data={
                "intersectionData": f"[{dto.to_json()}]"  # pyright: ignore[reportAttributeAccessIssue]
            },
            files=[
                (
                    "images",
                    ("images", "dummy image"),
                ),
            ],
            headers=await self._get_auth_headers(),
        )
        self._ensure_ok(res)

    async def get_image_content(self, intersection: Intersection) -> bytes:
        """
        Gets the content of an image

        Params:
            intersection: Intersection to get content of

        Returns:
            Raw image bytes
        """
        res = await self._client.get(
            f"{self._url}/api/flights/intersection_queue/{intersection.intersection_id}",
            headers=await self._get_auth_headers(),
        )
        return self._get_content(res)

    def _ensure_ok(self, res: httpx.Response) -> None:
        """
        Internal helper for methods that return nothing that ensures that
        an HTTP response was in the 2xx range
        """
        if res.status_code < 200 or res.status_code > 299:
            raise APIError(f"received bad status code: {res.status_code}")

    def _get_content(self, res: httpx.Response) -> bytes:
        """
        Internal helper that raises an exception if the HTTP response
        was invalid, otherwise returns the content
        """
        body = res.read()

        if res.status_code < 200 or res.status_code > 299:
            raise APIError(f"received bad status code: {res.status_code}\n{body}")

        return body

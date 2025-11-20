"""
This is currently a guess, none of these are implemented.

As it is now, this uses these models:
    Image: image_id, url, results
    QueuedTask: task_id, image_id, state(QUEUED, PENDING, FAILED)

And the endpoints:
    POST /image_queue_next
        If there's no QUEUED task, returns null
        If there is a QUEUED task, gets the oldest one
         and sets its state to PENDING, then returns it in {"task": Task}
    PUT /image_queue/{task_id}
        Updates a task in the queue. The only stateful field is `state`.
        If a task fails, this will be used to update it to FAILED, and we
        can decide what to do with that later.
    DELETE /image_queue/{task_id}
        Deletes a task from the queue. This is used when a task is finished
        successfully.
    
    GET /image/{image_id}
        Gets an image.
    PUT /image/{image_id}
        Updates an image. The only stateful field is `results`, which is just
        an unknown JSON object of AI results since we don't yet know what the
        API will return. Eventually I assume we'll have another AIResults model
        in the DB that'll be foreign keyed to the image and have the data in this
        object.
    GET /image_content/{image_id}
        Gets the raw bytes of an image by its ID.
        
I assume these will need to change, so this is set up to be pretty easy to
adjust later.
"""

import json
from typing import Optional
import httpx
from __future__ import annotations
from dataclasses import dataclass
from dataclasses_json import dataclass_json, LetterCase
from enum import Enum, auto

class QueuedTaskState(Enum):
    QUEUED = auto()
    PENDING = auto()
    FAILED = auto()

@dataclass
@dataclass_json(letter_case = LetterCase.CAMEL)
class QueuedTaskWrapper:
    """
    API result (assumed) for a queued task response, which is optional.
    Indicates if there is a queued task available or not.
    """

    task: Optional[QueuedTask]

@dataclass
@dataclass_json(letter_case = LetterCase.CAMEL)
class QueuedTask:
    """
    API representation of a queued image processing task.
     We don't actually know what the endpoint will look like yet.
     This is my best guess. Will change once we get something there
    """

    task_id: int
    image_id: int
    retry_count: int
    state: QueuedTaskState

@dataclass
@dataclass_json(letter_case = LetterCase.CAMEL)
class Image:
    """
    API representation of an image. This is also a guess.
    """

    image_id: int
    results: dict[str, str]

class APIError(Exception):
    pass

class APIClient:
    """
    An HTTP client that interacts with the API.
    """

    def __init__(self, url: str, headers: dict[str, str] = {}) -> None:
        """
        Initialize a new client.
        
        Params:
            url: Base URL to send requests to.
            headers: Optional headers to apply to all requests.
        """
        self._url = url.rstrip("/")
        self._client = httpx.AsyncClient()
        for key, value in headers.items():
            self._client.headers[key] = value

    async def close(self) -> None:
        """
        Clean up the client.
        """
        await self._client.aclose()

    def set_header(self, key: str, value: str) -> None:
        """
        Applies a header to be used on all requests.
        This will eventually be used for auth, hopefully.

        Params:
            key: Name of header
            value: Value of header
        """
        self._client.headers[key] = value

    async def next_queue(self) -> Optional[QueuedTask]:
        """
        Gets the next queued task available from the API.
        The API is expected to flag the task as PROCESSING.
        
        Returns:
            Next available task
        """
        res = await self._client.post(
            f"{self._url}/image_queue_next"
        )
        data = self._get_content(res)
        return QueuedTaskWrapper.from_json(data).task
    
    # The PUT endpoints in the spec typically only accept stateful fields,
    # so we'll filter here
    _PUT_QUEUE_FIELDS = ["state", "retry_count"]
    async def put_queue(self, task: QueuedTask) -> dict[str, any]:
        """
        Uploads an updated QueuedTask to the API

        Params:
            task: Task to update

        Returns:
            JSON response
        """
        res = await self._client.put(
            f"{self._url}/image_queue/{task.task_id}",
            content = json.dumps(
                {x: y for x, y, in task.to_dict().items() if x in self._PUT_QUEUE_FIELDS}
            )
        )
        return json.loads(self._get_content(res))
    
    async def delete_queue(self, task: QueuedTask) -> None:
        """
        Deletes a QueuedTask from the API (when processing is completed)
        
        Params:
            task: Task to delete
        """
        res = await self._client.delete(
            f"{self._url}/image_queue/{task.task_id}"
        )
        self._ensure_ok(res)

    async def get_image(self, image_id: int) -> None:
        """
        Gets an image.
        
        Params:
            image_id: ID of the image

        Returns: 
            Image object
        """
        res = await self._client.get(
            f"{self._url}/image/{image_id}"
        )
        data = self._get_content(res)
        return Image.from_json(data)
    
    _PUT_IMAGE_FIELDS = ["results"]
    async def put_image(self, image: Image) -> dict[str, any]:
        """
        Updates an image
        
        Params:
            image: Image to update

        Returns:
            JSON response
        """
        res = await self._client.put(
            f"{self._url}/image/{image.image_id}",
            content = json.dumps(
                {x: y for x, y, in image.to_dict().items() if x in self._PUT_IMAGE_FIELDS}
            )
        )
        return json.loads(self._get_content(res))
    
    async def get_image_content(self, image: Image) -> bytes:
        """
        Gets the content of an image
        
        Params:
            image: Image to get content for
            
        Returns:
            Raw image bytes
        """
        res = await self._client.get(
            f"{self._url}/image_content/{image.image_id}"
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
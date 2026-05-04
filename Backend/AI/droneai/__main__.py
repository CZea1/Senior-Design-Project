import asyncio
import os
import traceback

import dotenv

from .ai import process as ai_process
from .api import APIClient, APIError, Intersection
from .images import get_extension

dotenv.load_dotenv()
polling_interval = int(v) if (v := os.getenv("POLLING_INTERVAL")) else 10
max_threads = int(v) if (v := os.getenv("MAX_THREADS")) else 5
max_retries = int(v) if (v := os.getenv("MAX_RETRIES")) else 3
api_url = os.getenv("API_URL") or "http://sdmay26-20.ece.iastate.edu:5083"
cognito_endpoint = os.getenv("COGNITO_ENDPOINT")
cognito_client_id = os.getenv("COGNITO_CLIENT_ID")
cognito_client_secret = os.getenv("COGNITO_CLIENT_SECRET")
cognito_scope = os.getenv("COGNITO_SCOPE")
if (
    cognito_endpoint is None
    or cognito_client_id is None
    or cognito_client_secret is None
    or cognito_scope is None
):
    raise ValueError(
        "COGNITO_ENDPOINT, COGNITO_CLIENT_ID, COGNITO_CLIENT_SECRET, and COGNITO_SCOPE must be set"
    )

client = APIClient(
    api_url, cognito_endpoint, cognito_client_id, cognito_client_secret, cognito_scope
)


async def main() -> None:
    """
    Main event loop. Will never exit.
    """

    try:
        last_run_successful = True
        while True:
            if not last_run_successful:
                wait = polling_interval * 5
                print(f"pausing for {wait}s due to error")
                await asyncio.sleep(wait)

            last_run_successful = False

            try:
                intersection = await client.next_queue()
                if intersection is None:
                    await asyncio.sleep(polling_interval)
                    last_run_successful = True
                    continue
            except APIError as e:
                print(f"error while getting next intersection from queue: {e}")
                traceback.print_exc()
                continue

            print(f"claiming intersection {intersection.intersection_id}")
            try:
                res = await client.remove_from_queue(intersection)

                if not res:
                    print(
                        f"couldn't claim {intersection.intersection_id}, iterating to next"
                    )
                    continue
            except APIError as e:
                print(f"error while claiming intersection: {e}")
                traceback.print_exc()
                continue

            print(f"processing {intersection.intersection_id}")
            try:
                image = await client.get_image_content(intersection)
                ext = get_extension(image)

                # The AI processing stuff is not async, so this gets wrapped
                # in a thread
                result, processed_image = await asyncio.to_thread(
                    ai_process, image, ext
                )

            except Exception:
                print(
                    f"couldn't process {intersection.intersection_id}, marking failed"
                )
                traceback.print_exc()
                try:
                    await client.fail_processing(intersection)

                except APIError as e:
                    print(f"error while marking intersection as failed: {e}")
                    traceback.print_exc()

                continue

            print(
                f"sending processing result for {intersection.intersection_id} to API"
            )
            try:
                await client.complete_processing(intersection, result, processed_image)

            except APIError:
                print(
                    f"couldn't send result for {intersection.intersection_id}, marking failed"
                )
                traceback.print_exc()
                try:
                    await client.fail_processing(intersection)

                except APIError as e:
                    print(f"error while marking intersection as failed: {e}")
                    traceback.print_exc()

                continue

            print(f"processed intersection {intersection.intersection_id}")
            last_run_successful = True
    finally:
        await client.close()


if __name__ == "__main__":
    asyncio.run(main())

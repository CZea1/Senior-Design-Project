import os
from api import APIClient, QueuedTask, QueuedTaskState
from ai import process as ai_process
from images import get_extension
import asyncio
import traceback

polling_interval = int(v) if (v := os.getenv("POLLING_INTERVAL")) else 10
max_threads = int(v) if (v := os.getenv("MAX_THREADS")) else 5
max_retries = int(v) if (v := os.getenv("MAX_RETRIES")) else 3
api_url = os.getenv("API_URL") or "http://sdmay26-20.ece.iastate.edu:5083"
client = APIClient(api_url)

async def process_task(task: QueuedTask) -> None:
    """
    Processes a single task in another thread.
    Reports results to the API when done (unless an exception
    happens)

    Params:
        task: Task to process
    """
    # We expect that the API sets the state to PROCESSING when we get a task.
    # Otherwise, two clients could process the same task.
    # We won't do it here, but will have to see how this looks in backend

    image = await client.get_image(task.image_id)
    content = await client.get_image_content(image)
    ext = get_extension(content)

    # The AI processing stuff is not async, so this gets wrapped
    # in a thread
    result = await asyncio.to_thread(ai_process, image, content, ext)

    image.results = result
    await client.put_image(image)

    task.state = QueuedTaskState.COMPLETED
    await client.put_queue(task)

async def main() -> None:
    """
    Main event loop. Will never exit.
    """

    tasks: list[tuple[QueuedTask, asyncio.Task]] = []

    try:
        while True:
            more_tasks = False

            try:
                # Consume all available tasks that we can
                while True:
                    if len(tasks) >= max_threads:
                        more_tasks = True
                        break
                    next_task = await client.next_queue()
                    if next_task is None:
                        break
                    print(f"Queued task {next_task.task_id}")
                    tasks.append((next_task, asyncio.create_task(process_task(next_task))))

                # Clear out any finished tasks
                done = []
                for i, (queue_task, task) in enumerate(tasks):
                    if task.done():
                        print(f"Task {queue_task.task_id} is done")
                        if (exc := task.exception()) is not None:
                            print(f"Error in task worker for {queue_task.task_id}. Reporting to API")
                            traceback.print_exception(exc)

                            if queue_task.retry_count < max_retries:
                                queue_task.retry_count += 1
                                queue_task.state = QueuedTaskState.QUEUED
                                print(f"Task {queue_task.task_id} on retry {queue_task.retry_count}/{max_retries}, marking QUEUED for reprocessing")

                            else:
                                queue_task.state = QueuedTaskState.FAILED
                                print(f"Task {queue_task.task_id} has been retried {max_retries} times, marking FAILED")

                            try:
                                await client.put_queue(queue_task)

                            except Exception:
                                # This won't actually break things, just delay data. The API should push pending tasks
                                # back to the queued state if they don't get completed after a certain timeframe
                                print(f"Failure while reporting exception. Task {queue_task.task_id} will time out")
                                traceback.print_exc()

                        # Gotta do this after the loop to not modify the list as we're iterating
                        # Python doesn't like that
                        done.append(i)

                # Reversed since removing earlier is would change the index of future is
                for i in reversed(done):
                    queue_task, task = tasks.pop(i)
                    print(f"Removed task {queue_task.task_id}")

            except Exception:
                traceback.print_exc()
                print(f"An error occurred. Waiting {polling_interval}s to next task")
                more_tasks = True # In case the backend immediately queues a retry, not sure yet

            # So we don't accidentally DDOS the API :)
            if not more_tasks:
                await asyncio.sleep(polling_interval)
    finally:
        await client.close()


if __name__ == "__main__":
    asyncio.run(main())
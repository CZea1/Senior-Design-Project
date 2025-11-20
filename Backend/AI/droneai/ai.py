"""
This is a skeleton file. We'll eventually fill in Min's AI stuff here
"""

from api import Image

def process(image: Image, content: bytes, ext: str) -> dict[str, any]:
    """
    Processes an image.
    
    As of now, this returns a generic dict (str, any), assumed to be
    JSON-serializable. Eventually we'll probably have defined data objects
    for these in the backend instead.
    
    Each of these run in their own thread to completion.
    
    Params:
        image: API image object
        content: Raw image content
        ext: File extension (see _ALLOWED_TYPES in images.py, ie "jpg" or "png")

    Returns:
        Generic processing result, JSON-serializable
    """

    return {}
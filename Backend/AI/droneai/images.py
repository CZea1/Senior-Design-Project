import magic

_ALLOWED_TYPES = {
    "image/png": "png",
    "image/jpeg": "jpg"
}

def get_extension(image: bytes) -> str:
    """
    Determines the file extension for images we support from the image bytes

    Params:
        image: Raw bytes of image
    
    Returns:
        One of the types in the values of _ALLOWED_TYPES, ie "png" or "jpg" 
    """
    mime = magic.from_buffer(image, mime = True)
    ext = _ALLOWED_TYPES.get(mime)
    if ext is None:
        raise ValueError(f"Mime type {mime} is not one of the supported image types: {','.join(list(_ALLOWED_TYPES.values()))}")
    
    return ext
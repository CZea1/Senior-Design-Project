import magic

_ALLOWED_TYPES = {"image/png": "png", "image/jpeg": "jpg"}


def get_mime(image: bytes) -> str:
    """
    Determines the MIME type of an image from its bytes

    Params:
        image: Raw bytes of image

    Returns:
        MIME type of image, eg "image/png"
    """
    mime = magic.from_buffer(image, mime=True)
    if mime not in _ALLOWED_TYPES:
        raise ValueError(
            f"Mime type {mime} is not one of the supported image types: {','.join(list(_ALLOWED_TYPES.values()))}"
        )
    return mime


def get_extension(image: bytes) -> str:
    """
    Determines the file extension for images we support from the image bytes

    Params:
        image: Raw bytes of image

    Returns:
        One of the types in the values of _ALLOWED_TYPES, ie "png" or "jpg"
    """
    mime = magic.from_buffer(image, mime=True)
    ext = _ALLOWED_TYPES.get(mime)
    if ext is None:
        raise ValueError(
            f"Mime type {mime} is not one of the supported image types: {','.join(list(_ALLOWED_TYPES.values()))}"
        )

    return ext

import pytest
from pathlib import Path
from droneai.images import get_extension

@pytest.fixture
def resources():
    return Path(__file__).parent / "resources"

def test_ext_jimmy(resources):
    path = resources / "jimmy.jpg"
    assert path.exists()
    with open(path, "rb") as f:
        img = f.read()
    ext = get_extension(img)
    assert ext == "jpg"

def test_ext_keith(resources):
    path = resources / "keith.png"
    assert path.exists()
    with open(path, "rb") as f:
        img = f.read()
    ext = get_extension(img)
    assert ext == "png"

def test_ext_myfriendsniffles(resources):
    path = resources / "myfriendsniffles.webp"
    assert path.exists()
    with open(path, "rb") as f:
        img = f.read()
    try:
        get_extension(img)
        assert False, "should have gotten an error"
    except ValueError:
        pass
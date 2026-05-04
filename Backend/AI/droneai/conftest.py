"Added so pytest can find the ai module when running the real tests"
import sys
import os

sys.path.insert(0, os.path.dirname(__file__))
"""
AI inference module for corn growth stage classification.
Replaces random stub with trained YOLOv8 classification model.
"""

import io
import numpy as np
import cv2
from dataclasses import dataclass
from dataclasses_json import LetterCase, dataclass_json
from ultralytics import YOLO

# ── Model loaded once at import time ─────────────────────────────────────────
# Place best.pt in the same directory as ai.py, or provide an absolute path.
_MODEL = YOLO("best.pt")

# Must match the folder names you trained on, in index order.
# YOLO assigns class indices alphabetically, so this order is fixed.
_CLASS_NAMES = [
    "0_Bare_Soil",
    "1_Early_Growth",
    "2_Mid_Growth",
    "3_Canopy_Closure",
    "4_Tasseling",
    "5_Senescence",
    "6_Background",
]


@dataclass_json(letter_case=LetterCase.CAMEL)
@dataclass
class AnalysisResult:
    """
    AI analysis result for one image.
    growth_stage: int index matching _CLASS_NAMES above (0-6)
    probability:  float confidence of the top prediction (0.0 - 1.0)
    """
    growth_stage: int
    probability: float


def process(content: bytes, ext: str) -> tuple[AnalysisResult, bytes]:
    """
    Classifies a drone image tile into a corn growth stage.

    Params:
        content: Raw image bytes (jpg or png)
        ext:     File extension string, eg "jpg" or "png"

    Returns:
        AnalysisResult with growth_stage index and confidence probability
        Processed image bytes (returned unchanged — annotate here if needed)
    """
    # Decode raw bytes into an OpenCV image array
    arr = np.frombuffer(content, dtype=np.uint8)
    img = cv2.imdecode(arr, cv2.IMREAD_COLOR)
    if img is None:
        raise ValueError(f"Could not decode image with extension '{ext}'")

    # Run inference — verbose=False suppresses per-image console output
    results = _MODEL(img, verbose=False)

    # YOLOv8 classification results: probs is a Probs object
    probs      = results[0].probs
    top_index  = int(probs.top1)
    top_prob   = float(probs.top1conf)

    return AnalysisResult(
        growth_stage=top_index,
        probability=top_prob,
    ), content
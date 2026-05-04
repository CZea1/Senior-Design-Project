"""
Standalone test for ai.py — no backend server needed.
Run with: python .\test_ai.py
"""

import sys
from pathlib import Path

# Test with any jpg tile from resources — edit this path to point at your dataset
TEST_IMAGE = r"tests\resources\1_Early_Growth\CS19_G2F_041619_RC_images_DJI_0046.JPG_tile11_G8_BG2_RS0.07.jpg"

CLASS_NAMES = [
    "0_Bare_Soil",
    "1_Early_Growth",
    "2_Mid_Growth",
    "3_Canopy_Closure",
    "4_Tasseling",
    "5_Senescence",
    "6_Background",
]

def main():
    # Read the image as raw bytes — exactly how the backend sends it
    image_path = Path(TEST_IMAGE)
    if not image_path.exists():
        print(f"Image not found: {TEST_IMAGE}")
        print("Edit TEST_IMAGE path to point at any .jpg tile from your dataset")
        sys.exit(1)

    with open(image_path, "rb") as f:
        content = f.read()

    print(f"Testing with: {image_path.name}")
    print(f"Image size:   {len(content):,} bytes")
    print()

    # Import and call exactly as the backend does
    from ai import process, AnalysisResult

    result, processed_image = process(content, "jpg")

    print(f"growth_stage:  {result.growth_stage} ({CLASS_NAMES[result.growth_stage]})")
    print(f"probability:   {result.probability:.4f} ({result.probability*100:.1f}%)")
    print(f"output bytes:  {len(processed_image):,}")
    print()
    print("JSON output (what the backend sends to the API):")
    print(result.to_json())

if __name__ == "__main__":
    main()


from ai import process

DATASET = r"tests\resources"
import os

for class_folder in sorted(os.listdir(DATASET)):
    folder_path = os.path.join(DATASET, class_folder)
    if not os.path.isdir(folder_path):
        continue
    
    # Grab the first tile in each class
    tiles = [f for f in os.listdir(folder_path) if f.endswith(".jpg")]
    if not tiles:
        continue
    
    with open(os.path.join(folder_path, tiles[0]), "rb") as f:
        content = f.read()
    
    result, _ = process(content, "jpg")
    predicted = CLASS_NAMES[result.growth_stage]
    match = "✓" if predicted == class_folder else f"✗ (predicted {predicted})"
    print(f"{class_folder:<25} → {predicted:<25} {result.probability:.3f}  {match}")
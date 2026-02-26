import cv2
import numpy as np
import os

def calculate_canopy_cover(image_tile):
    """
    Calculates the percentage of green canopy using the Excess Green (ExG) index.
    ExG = 2*Green - Red - Blue
    """
    # Convert to float for math operations to prevent clipping
    b, g, r = cv2.split(image_tile.astype(np.float32))
    
    # Calculate Excess Green (ExG)
    exg = 2 * g - r - b
    
    # Thresholding: If ExG is greater than 30, it's likely a plant pixel
    _, plant_mask = cv2.threshold(exg, 30, 255, cv2.THRESH_BINARY)
    
    # Calculate percentage of plant pixels
    total_pixels = plant_mask.shape[0] * plant_mask.shape[1]
    plant_pixels = np.count_nonzero(plant_mask)
    canopy_percent = (plant_pixels / total_pixels) * 100
    
    return canopy_percent, plant_mask

def process_drone_image(image_path, output_dir, tile_size=640):
    """Slices a giant drone image into YOLO-ready tiles and auto-labels them."""
    if not os.path.exists(output_dir):
        os.makedirs(output_dir)
        
    img = cv2.imread(image_path)
    if img is None:
        print(f"Error: Could not read {image_path}")
        return

    height, width, _ = img.shape
    print(f"Processing image: {width}x{height}...")

    tile_count = 0
    
    # Loop through the image and slice it into 640x640 tiles
    for y in range(0, height - tile_size, tile_size):
        for x in range(0, width - tile_size, tile_size):
            tile = img[y:y+tile_size, x:x+tile_size]
            
            # Calculate how much corn is in this tile
            canopy_pct, mask = calculate_canopy_cover(tile)
            
            # AUTO-LABELING LOGIC based on Canopy %
            if canopy_pct < 5.0:
                label = "0_Bare_Soil"
            elif canopy_pct < 20.0:
                label = "1_Early_Growth"
            elif canopy_pct < 50.0:
                label = "2_Mid_Growth"
            else:
                label = "3_Canopy_Closure"
                
            # Create label folder if it doesn't exist
            label_dir = os.path.join(output_dir, label)
            os.makedirs(label_dir, exist_ok=True)
            
            # Save the tile
            save_path = os.path.join(label_dir, f"tile_{tile_count}_{canopy_pct:.1f}pct.jpg")
            cv2.imwrite(save_path, tile)
            tile_count += 1

    print(f"Done! Successfully generated and auto-labeled {tile_count} tiles in '{output_dir}'.")

# --- RUN THE SCRIPT ---
# Change this to the path of one of the images you downloaded
input_image = "DJI_0098.jpg" 
output_folder = "Auto_Labeled_Dataset"

process_drone_image(input_image, output_folder)
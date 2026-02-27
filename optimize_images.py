import os
import glob
from PIL import Image

def optimize_images(directory):
    # Find all jpegs and pngs
    image_files = []
    for ext in ('*.jpg', '*.jpeg', '*.png', '*.JPG', '*.JPEG', '*.PNG'):
        image_files.extend(glob.glob(os.path.join(directory, ext)))
    
    max_dimension = 1920
    
    for file_path in image_files:
        try:
            img = Image.open(file_path)
            
            # Skip if it's already a webp disguised as something else? unlikely.
            
            # Check dimensions and resize if necessary
            width, height = img.size
            if width > max_dimension or height > max_dimension:
                # Calculate new dimensions preserving aspect ratio
                if width > height:
                    new_width = max_dimension
                    new_height = int(height * (max_dimension / width))
                else:
                    new_height = max_dimension
                    new_width = int(width * (max_dimension / height))
                
                print(f"Resizing {os.path.basename(file_path)} from {width}x{height} to {new_width}x{new_height}")
                img = img.resize((new_width, new_height), Image.Resampling.LANCZOS)
            
            # Prepare new filename
            base_name, _ = os.path.splitext(file_path)
            new_file_path = f"{base_name}.webp"
            
            # Convert and save as webp
            # If image has an alpha channel, save with transparency
            if img.mode in ('RGBA', 'LA') or (img.mode == 'P' and 'transparency' in img.info):
                # Ensure it's RGBA for webp with transparency
                img = img.convert('RGBA')
                img.save(new_file_path, 'webp', quality=85)
            else:
                # Convert to RGB if it's not already, standard for webp
                if img.mode != 'RGB':
                    img = img.convert('RGB')
                img.save(new_file_path, 'webp', quality=85)
                
            print(f"Successfully optimized: {os.path.basename(file_path)} -> {os.path.basename(new_file_path)}")
            
        except Exception as e:
            print(f"Failed to process {file_path}: {e}")

if __name__ == "__main__":
    optimize_images(".")

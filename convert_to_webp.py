import os
import re
from PIL import Image

# --- CONFIGURATION ---
# Set this to the folder you want to process. Use '.' for the current directory.
TARGET_DIRECTORY = '.' 

# Image extensions to look for
IMAGE_EXTENSIONS = {'.png', '.jpg', '.jpeg'}

# Code files to update (add or remove extensions based on your project)
CODE_EXTENSIONS = {'.html', '.css', '.js', '.jsx', '.tsx', '.vue', '.php', '.json', '.md'}
# ---------------------

def process_project(directory):
    converted_images = {} # Stores mapping of old_filename -> new_filename
    
    print("Step 1: Converting images to WebP...")
    # PASS 1: Find and convert images
    for root, _, files in os.walk(directory):
        for file in files:
            name, ext = os.path.splitext(file)
            if ext.lower() in IMAGE_EXTENSIONS:
                old_path = os.path.join(root, file)
                new_filename = f"{name}.webp"
                new_path = os.path.join(root, new_filename)
                
                try:
                    # Convert to WebP
                    with Image.open(old_path) as img:
                        # Convert RGBA to RGB if saving a JPEG (though we are saving as WebP which supports transparency)
                        img.save(new_path, 'webp', quality=85)
                    
                    # Delete the original image
                    os.remove(old_path)
                    
                    # Log the conversion for the next step
                    converted_images[file] = new_filename
                    print(f"Converted: {file} -> {new_filename}")
                    
                except Exception as e:
                    print(f"Failed to convert {old_path}: {e}")

    if not converted_images:
        print("No images found to convert.")
        return

    print("\nStep 2: Updating code references...")
    # PASS 2: Find code files and replace references
    for root, _, files in os.walk(directory):
        for file in files:
            ext = os.path.splitext(file)[1].lower()
            
            if ext in CODE_EXTENSIONS:
                file_path = os.path.join(root, file)
                
                try:
                    # Read the code file
                    with open(file_path, 'r', encoding='utf-8') as f:
                        content = f.read()
                    
                    original_content = content
                    
                    # Replace every old filename with the new WebP filename
                    for old_name, new_name in converted_images.items():
                        # We use regex to ensure case-insensitive replacement (e.g., Image.PNG -> Image.webp)
                        # re.escape ensures that special characters in filenames (like spaces or dashes) don't break the regex
                        pattern = re.compile(re.escape(old_name), re.IGNORECASE)
                        content = pattern.sub(new_name, content)
                    
                    # Only write back if changes were made
                    if content != original_content:
                        with open(file_path, 'w', encoding='utf-8') as f:
                            f.write(content)
                        print(f"Updated references in: {file_path}")
                        
                except UnicodeDecodeError:
                    print(f"Skipped {file_path} (Not a standard UTF-8 text file)")
                except Exception as e:
                    print(f"Failed to update {file_path}: {e}")

    print("\nDone! All images converted and code updated.")

if __name__ == "__main__":
    process_project(TARGET_DIRECTORY)
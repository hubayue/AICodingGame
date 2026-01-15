import os
import argparse
from rembg import remove, new_session
from PIL import Image
from tqdm import tqdm
import io

def process_images(input_dir, output_dir):
    """
    Remove background from images in input_dir and save to output_dir.
    """
    if not os.path.exists(output_dir):
        os.makedirs(output_dir)

    # Get list of image files
    valid_extensions = {'.png', '.jpg', '.jpeg', '.bmp', '.webp'}
    files = [f for f in os.listdir(input_dir) if os.path.splitext(f)[1].lower() in valid_extensions]
    
    if not files:
        print(f"No image files found in {input_dir}")
        return

    print(f"Found {len(files)} images. Processing...")
    
    # Create a session to reuse the model (much faster for batch processing)
    session = new_session()

    for filename in tqdm(files, desc="Removing backgrounds"):
        input_path = os.path.join(input_dir, filename)
        output_path = os.path.join(output_dir, os.path.splitext(filename)[0] + '.png')

        try:
            with open(input_path, 'rb') as i:
                input_data = i.read()
                output_data = remove(input_data, session=session)
                
                # Verify if the output is valid
                if output_data:
                    with open(output_path, 'wb') as o:
                        o.write(output_data)
                else:
                    print(f"Warning: Could not process {filename}")
                    
        except Exception as e:
            print(f"Error processing {filename}: {e}")

    print(f"Done! Processed images saved to {output_dir}")

if __name__ == "__main__":
    parser = argparse.ArgumentParser(description="Batch remove background from images using AI (rembg).")
    parser.add_argument("input_dir", help="Directory containing input images")
    parser.add_argument("output_dir", help="Directory to save processed images")
    parser.add_argument("--overwrite", action="store_true", help="Overwrite existing files in output directory")
    
    args = parser.parse_args()
    
    if not os.path.exists(args.input_dir):
        print(f"Error: Input directory '{args.input_dir}' does not exist.")
    else:
        process_images(args.input_dir, args.output_dir, args.overwrite)

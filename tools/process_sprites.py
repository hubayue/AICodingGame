import os
import argparse
from rembg import remove, new_session
from PIL import Image
from tqdm import tqdm
import io

def process_images(input_dir, output_dir, overwrite=False, progress_callback=None):
    """
    Remove background from images in input_dir and save to output_dir.
    
    Args:
        input_dir: Source directory
        output_dir: Destination directory
        overwrite: Whether to overwrite existing files
        progress_callback: Optional function(current, total, filename) to report progress
    """
    if not os.path.exists(output_dir):
        os.makedirs(output_dir)

    # Get list of image files
    valid_extensions = {'.png', '.jpg', '.jpeg', '.bmp', '.webp'}
    files = [f for f in os.listdir(input_dir) if os.path.splitext(f)[1].lower() in valid_extensions]
    
    if not files:
        if progress_callback:
            progress_callback(0, 0, "No files found")
        print(f"No image files found in {input_dir}")
        return

    # Filter out files that already exist in output_dir unless overwrite is True
    files_to_process = []
    skipped_count = 0
    
    for f in files:
        output_name = os.path.splitext(f)[0] + '.png'
        output_path = os.path.join(output_dir, output_name)
        
        if os.path.exists(output_path) and not overwrite:
            skipped_count += 1
        else:
            files_to_process.append(f)

    if skipped_count > 0:
        print(f"Skipping {skipped_count} files that already exist.")

    if not files_to_process:
        if progress_callback:
            progress_callback(len(files), len(files), "Done")
        print("No new files to process.")
        return

    print(f"Found {len(files_to_process)} new images to process...")
    
    # Create a session to reuse the model (much faster for batch processing)
    session = new_session()
    total_files = len(files_to_process)

    for i, filename in enumerate(tqdm(files_to_process, desc="Removing backgrounds")):
        if progress_callback:
            progress_callback(i, total_files, f"Processing {filename}...")

        input_path = os.path.join(input_dir, filename)
        output_path = os.path.join(output_dir, os.path.splitext(filename)[0] + '.png')

        try:
            with open(input_path, 'rb') as f:
                input_data = f.read()
                output_data = remove(input_data, session=session)
                
                # Verify if the output is valid
                if output_data:
                    with open(output_path, 'wb') as o:
                        o.write(output_data)
                else:
                    print(f"Warning: Could not process {filename}")
                    
        except Exception as e:
            print(f"Error processing {filename}: {e}")
            
    if progress_callback:
        progress_callback(total_files, total_files, "Done!")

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

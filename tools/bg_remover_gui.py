import tkinter as tk
from tkinter import filedialog, messagebox, ttk
import threading
import os
import sys

# Ensure we can import from the same directory
sys.path.append(os.path.dirname(os.path.abspath(__file__)))
from process_sprites import process_images

class BgRemoverApp:
    def __init__(self, root):
        self.root = root
        self.root.title("AI 背景移除工具 (AI Background Remover)")
        self.root.geometry("600x450")
        
        # Style
        style = ttk.Style()
        style.configure("TButton", padding=6, font=('Helvetica', 10))
        style.configure("TLabel", font=('Helvetica', 10))
        
        # Variables
        self.input_dir = tk.StringVar(value="")
        self.output_dir = tk.StringVar(value="")
        self.overwrite_var = tk.BooleanVar(value=False)
        self.status_var = tk.StringVar(value="Ready")
        self.progress_var = tk.DoubleVar(value=0)
        
        self.create_widgets()
        
    def create_widgets(self):
        main_frame = ttk.Frame(self.root, padding="20")
        main_frame.pack(fill=tk.BOTH, expand=True)
        
        # Input Directory Selection
        ttk.Label(main_frame, text="Input Directory (Raw Images):").pack(anchor=tk.W, pady=(0, 5))
        
        input_frame = ttk.Frame(main_frame)
        input_frame.pack(fill=tk.X, pady=(0, 15))
        
        ttk.Entry(input_frame, textvariable=self.input_dir).pack(side=tk.LEFT, fill=tk.X, expand=True, padx=(0, 10))
        ttk.Button(input_frame, text="Browse...", command=self.browse_input).pack(side=tk.RIGHT)
        
        # Output Directory Selection
        ttk.Label(main_frame, text="Output Directory (Processed Images):").pack(anchor=tk.W, pady=(0, 5))
        
        output_frame = ttk.Frame(main_frame)
        output_frame.pack(fill=tk.X, pady=(0, 15))
        
        ttk.Entry(output_frame, textvariable=self.output_dir).pack(side=tk.LEFT, fill=tk.X, expand=True, padx=(0, 10))
        ttk.Button(output_frame, text="Browse...", command=self.browse_output).pack(side=tk.RIGHT)
        
        # Options
        ttk.Checkbutton(main_frame, text="Overwrite existing files (强制覆盖已存在文件)", variable=self.overwrite_var).pack(anchor=tk.W, pady=(0, 20))
        
        # Progress
        ttk.Label(main_frame, textvariable=self.status_var).pack(anchor=tk.W, pady=(0, 5))
        self.progress_bar = ttk.Progressbar(main_frame, variable=self.progress_var, maximum=100)
        self.progress_bar.pack(fill=tk.X, pady=(0, 20))
        
        # Buttons
        self.start_btn = ttk.Button(main_frame, text="Start Processing (开始处理)", command=self.start_processing)
        self.start_btn.pack(fill=tk.X, pady=(0, 10))
        
        # Log Area
        ttk.Label(main_frame, text="Log:").pack(anchor=tk.W, pady=(0, 5))
        self.log_text = tk.Text(main_frame, height=8, width=50, state=tk.DISABLED)
        self.log_text.pack(fill=tk.BOTH, expand=True)
        
        # Set default paths if they exist
        base_dir = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
        default_input = os.path.join(base_dir, "assets", "raw_sprites")
        default_output = os.path.join(base_dir, "assets", "processed_sprites")
        
        if os.path.exists(default_input):
            self.input_dir.set(default_input)
        if os.path.exists(default_output):
            self.output_dir.set(default_output)

    def browse_input(self):
        directory = filedialog.askdirectory()
        if directory:
            self.input_dir.set(directory)
            
    def browse_output(self):
        directory = filedialog.askdirectory()
        if directory:
            self.output_dir.set(directory)
            
    def log(self, message):
        self.log_text.config(state=tk.NORMAL)
        self.log_text.insert(tk.END, message + "\n")
        self.log_text.see(tk.END)
        self.log_text.config(state=tk.DISABLED)
        
    def update_progress(self, current, total, message):
        if total > 0:
            percentage = (current / total) * 100
            self.progress_var.set(percentage)
        self.status_var.set(f"{message} ({current}/{total})")
        self.root.update_idletasks()

    def start_processing(self):
        input_path = self.input_dir.get()
        output_path = self.output_dir.get()
        
        if not input_path or not output_path:
            messagebox.showerror("Error", "Please select both input and output directories.")
            return
            
        if not os.path.exists(input_path):
            messagebox.showerror("Error", "Input directory does not exist.")
            return
            
        self.start_btn.config(state=tk.DISABLED)
        self.progress_var.set(0)
        self.log("Starting processing...")
        
        # Run in separate thread
        thread = threading.Thread(target=self.run_process, args=(input_path, output_path, self.overwrite_var.get()))
        thread.daemon = True
        thread.start()
        
    def run_process(self, input_path, output_path, overwrite):
        try:
            process_images(
                input_path, 
                output_path, 
                overwrite, 
                progress_callback=self.update_progress
            )
            self.log("Processing complete!")
            self.status_var.set("Processing complete!")
            messagebox.showinfo("Success", "Background removal complete!")
        except Exception as e:
            self.log(f"Error: {str(e)}")
            messagebox.showerror("Error", f"An error occurred: {str(e)}")
        finally:
            self.start_btn.config(state=tk.NORMAL)

if __name__ == "__main__":
    root = tk.Tk()
    app = BgRemoverApp(root)
    root.mainloop()

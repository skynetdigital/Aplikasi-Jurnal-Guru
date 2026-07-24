import os
import glob

# The directory to search in
src_dir = r"d:\Aplikasi Jurnal Guru\src"

# Define the replacements (from -> to)
# Note: we want to replace Tailwind color classes specifically.
# Since words like "indigo" might just be part of a color, a simple string replace is usually fine for tailwind classes.
replacements = {
    "indigo-": "blue-",
    "purple-": "cyan-",
    "pink-500": "teal-600",
    "emerald-500": "sky-500",
}

files = glob.glob(src_dir + "/**/*.tsx", recursive=True) + glob.glob(src_dir + "/**/*.ts", recursive=True)

changed_files = 0
for filepath in files:
    with open(filepath, "r", encoding="utf-8") as f:
        original_content = f.read()
    
    content = original_content
    for old_str, new_str in replacements.items():
        content = content.replace(old_str, new_str)
        
    if content != original_content:
        with open(filepath, "w", encoding="utf-8") as f:
            f.write(content)
        print(f"Updated colors in: {filepath}")
        changed_files += 1

print(f"Color replacement complete. {changed_files} files modified.")

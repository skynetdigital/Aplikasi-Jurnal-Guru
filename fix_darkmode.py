import os
import re

files_to_fix = [
    r"d:\Aplikasi Jurnal Guru\src\app\dashboard\guru\page.tsx",
    r"d:\Aplikasi Jurnal Guru\src\components\GuruActions.tsx",
    r"d:\Aplikasi Jurnal Guru\src\components\SiswaActions.tsx"
]

replacements = {
    'text-gray-900': 'text-gray-900 dark:text-gray-100',
    'text-gray-500': 'text-gray-500 dark:text-gray-400',
    'bg-white': 'bg-white dark:bg-slate-900',
    'border-gray-100': 'border-gray-100 dark:border-slate-800',
    'border-gray-200': 'border-gray-200 dark:border-slate-700',
    'text-gray-600': 'text-gray-600 dark:text-gray-300',
    'bg-gray-50': 'bg-gray-50 dark:bg-slate-800',
    'text-gray-700': 'text-gray-700 dark:text-gray-200',
    'hover:bg-gray-50/50': 'hover:bg-gray-50/50 dark:hover:bg-slate-800/50',
    'bg-blue-50': 'bg-blue-50 dark:bg-blue-900/30',
    'text-blue-700': 'text-blue-700 dark:text-blue-400',
    'bg-purple-50': 'bg-purple-50 dark:bg-purple-900/30',
    'text-purple-700': 'text-purple-700 dark:text-purple-400',
    'hover:bg-gray-50': 'hover:bg-gray-50 dark:hover:bg-slate-800',
    'hover:bg-indigo-50': 'hover:bg-indigo-50 dark:hover:bg-indigo-900/30',
    'hover:bg-rose-50': 'hover:bg-rose-50 dark:hover:bg-rose-900/30',
    'bg-black/40': 'bg-black/40 dark:bg-black/60',
    'bg-gray-100': 'bg-gray-100 dark:bg-slate-800',
    'hover:bg-gray-200': 'hover:bg-gray-200 dark:hover:bg-slate-700'
}

for filepath in files_to_fix:
    with open(filepath, "r", encoding="utf-8") as f:
        content = f.read()
    
    original = content
    for old, new in replacements.items():
        # Avoid double replacing
        if new in content:
            continue
        content = content.replace(old, new)
        
    if content != original:
        with open(filepath, "w", encoding="utf-8") as f:
            f.write(content)
        print(f"Fixed: {filepath}")
    else:
        print(f"No change: {filepath}")

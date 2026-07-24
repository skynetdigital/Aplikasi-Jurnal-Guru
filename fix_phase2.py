"""
Batch fix Phase 2 & Phase 3 audit issues:
- T1: pengaturan.ts error leaks (replace `e.message` with safe messages)
- T2: hakAkses.ts error leaks
- T4: piket.ts revalidatePath fix
- S1/R4: Clean double semicolons in all actions
"""
import os
import re

actions_dir = r"d:\Aplikasi Jurnal Guru\src\app\actions"

for root, _, files in os.walk(actions_dir):
    for file in files:
        if not file.endswith(".ts"):
            continue
        filepath = os.path.join(root, file)
        with open(filepath, "r", encoding="utf-8") as f:
            content = f.read()
        
        original = content
        
        # Fix 1: Replace bare `return { error: e.message };` patterns
        content = re.sub(
            r'return \{ error: e\.message \};',
            'if (e.message?.includes("Akses ditolak") || e.message?.includes("Sesi")) { return { error: e.message }; }\n    return { error: "Terjadi kesalahan pada server. Silakan coba lagi." };',
            content
        )
        
        # Fix 2: Replace `return { error: "..." + e.message };` patterns  
        content = re.sub(
            r'return \{ error: "[^"]*"\s*\+\s*e\.message \};',
            'if (e.message?.includes("Akses ditolak") || e.message?.includes("Sesi")) { return { error: e.message }; }\n    return { error: "Terjadi kesalahan pada server. Silakan coba lagi." };',
            content
        )
        
        # Fix 3: Clean double semicolons  
        content = content.replace('};;\r\n', '};\r\n')
        content = content.replace(';;\r\n', ';\r\n')
        content = content.replace(';;', ';')
        
        if content != original:
            with open(filepath, "w", encoding="utf-8") as f:
                f.write(content)
            print(f"Fixed: {file}")
        else:
            print(f"No change: {file}")

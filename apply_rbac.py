import os
import re

actions_dir = r"d:\Aplikasi Jurnal Guru\src\app\actions"

# Definitions of what to replace in each file
replacements = {
    "siswa.ts": [
        (r'await requireAuth\(\);', r'await requireRole("kbm", "manage");'),
        (r'import { requireAuth }', r'import { requireRole }')
    ],
    "pelanggaran.ts": [
        (r'export async function createPelanggaran[\s\S]*?await requireAuth\(\);', 
         lambda m: m.group(0).replace('await requireAuth();', 'await requireRole("pelanggaran", "report");')),
        (r'export async function updatePelanggaran[\s\S]*?await requireAuth\(\);', 
         lambda m: m.group(0).replace('await requireAuth();', 'await requireRole("pelanggaran", "manage");')),
        (r'export async function deletePelanggaran[\s\S]*?await requireAuth\(\);', 
         lambda m: m.group(0).replace('await requireAuth();', 'await requireRole("pelanggaran", "manage");')),
        (r'import { requireAuth }', r'import { requireRole }')
    ],
    "piket.ts": [
        (r'await requireAuth\(\);', r'await requireRole("piket", "manage");'),
        (r'import { requireAuth }', r'import { requireRole }')
    ],
    "jurnal.ts": [
        (r'await requireAuth\(\);', r'await requireRole("jurnal", "write");'),
        (r'import { requireAuth }', r'import { requireRole }')
    ],
    "absensi.ts": [
        (r'await requireAuth\(\);', r'await requireRole("absensi", "write");'),
        (r'import { requireAuth }', r'import { requireRole }')
    ],
    "notifikasi.ts": [
        (r'await requireAuth\(\);', r'await requireRole("kbm", "manage");'),
        (r'import { requireAuth }', r'import { requireRole }')
    ],
    "bk.ts": [
        (r'await requireAuth\(\);', r'await requireRole("bk", "manage");'),
        (r'import { requireAuth }', r'import { requireRole }')
    ],
}

for filename, rules in replacements.items():
    filepath = os.path.join(actions_dir, filename)
    if os.path.exists(filepath):
        with open(filepath, "r", encoding="utf-8") as f:
            content = f.read()
        
        original = content
        for pattern, repl in rules:
            if callable(repl):
                content = re.sub(pattern, repl, content, count=1)
            else:
                content = re.sub(pattern, repl, content)
        
        if content != original:
            with open(filepath, "w", encoding="utf-8") as f:
                f.write(content)
            print(f"Updated RBAC in {filename}")
        else:
            print(f"No changes made in {filename}")
    else:
        print(f"File not found: {filename}")

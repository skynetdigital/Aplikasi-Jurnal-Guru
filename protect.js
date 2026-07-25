const fs = require('fs');
const path = require('path');

const protections = {
  'guru/page.tsx': { mod: 'kbm', act: 'read' },
  'siswa/page.tsx': { mod: 'kbm', act: 'read' },
  'jadwal/page.tsx': { mod: 'kbm', act: 'read' },
  'kesiswaan/page.tsx': { mod: 'kbm', act: 'read' },
  'bk/page.tsx': { mod: 'bk', act: 'read' },
  'pelanggaran/page.tsx': { mod: 'pelanggaran', act: 'read' },
  'ekstra/page.tsx': { mod: 'ekstra', act: 'read' },
  'absensi/page.tsx': { mod: 'absensi', act: 'read' },
  'jurnal/page.tsx': { mod: 'jurnal', act: 'read' },
  'nilai/page.tsx': { mod: 'nilai', act: 'read' },
};

const basePath = 'src/app/dashboard';

for (const [file, perm] of Object.entries(protections)) {
  const filePath = path.join(basePath, file);
  if (fs.existsSync(filePath)) {
    let content = fs.readFileSync(filePath, 'utf-8');
    
    if (content.includes('await requireRole(')) continue;

    if (!content.includes('requireRole')) {
      content = 'import { requireRole } from "@/lib/auth-guard";\n' + content;
    }
    
    const funcRegex = /export default async function \w+Page\s*\([^)]*\)\s*\{/;
    const match = content.match(funcRegex);
    if (match) {
      const insertion = `\n  await requireRole("${perm.mod}", "${perm.act}");`;
      content = content.slice(0, match.index + match[0].length) + insertion + content.slice(match.index + match[0].length);
      fs.writeFileSync(filePath, content);
      console.log(`Protected ${file}`);
    } else {
      console.log(`Could not find function signature in ${file}`);
    }
  } else {
    console.log(`File not found: ${file}`);
  }
}

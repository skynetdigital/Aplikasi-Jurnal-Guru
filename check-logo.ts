import { PrismaClient } from '@prisma/client';
const prisma = new PrismaClient();

async function main() {
  const p = await prisma.pengaturanSekolah.findFirst();
  console.log('LOGO_URL:', p?.logoUrl);
}

main().finally(() => prisma.$disconnect());

import { requireRole, getUserPermissions } from "@/lib/auth-guard";
import { prisma } from "@/lib/prisma";
import { NilaiClient } from "@/components/NilaiClient";

export default async function NilaiPage() {
  const session = await requireRole("nilai", "read");
  const perms = await getUserPermissions(session.user.role as string);
  const canWriteNilai = !!perms.nilai?.write;
  const [kelases, mapels, siswas, nilais] = await Promise.all([
    prisma.kelas.findMany({ orderBy: { nama: "asc" } }),
    prisma.mapel.findMany({ orderBy: { nama: "asc" } }),
    prisma.siswa.findMany({ orderBy: { nama: "asc" } }),
    prisma.nilai.findMany({
      include: { siswa: true, mapel: true },
      orderBy: { id: "desc" },
    }),
  ]);

  return <NilaiClient kelases={kelases} mapels={mapels} siswas={siswas} nilais={nilais} canWriteNilai={canWriteNilai} />;
}

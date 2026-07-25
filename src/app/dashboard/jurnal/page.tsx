import { requireRole, getUserPermissions } from "@/lib/auth-guard";
import { prisma } from "@/lib/prisma";
import { JurnalClient } from "@/components/JurnalClient";

export default async function JurnalPage() {
  const session = await requireRole("jurnal", "read");
  const perms = await getUserPermissions(session.user.role as string);
  const canWriteJurnal = !!perms.jurnal?.write;
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const tomorrow = new Date(today);
  tomorrow.setDate(tomorrow.getDate() + 1);

  const [jurnals, kelases, gurus, mapels, absensiHariIni] = await Promise.all([
    prisma.jurnal.findMany({
      include: {
        kelas: true,
        guru: true,
        mapel: true,
      },
      orderBy: { tanggal: "desc" },
    }),
    prisma.kelas.findMany({ orderBy: { nama: "asc" } }),
    prisma.guru.findMany({ orderBy: { nama: "asc" } }),
    prisma.mapel.findMany({ orderBy: { nama: "asc" } }),
    prisma.absensiSiswa.findMany({
      where: {
        absensi: {
          tanggal: { gte: today, lt: tomorrow },
        },
      },
      include: {
        siswa: true,
      },
    }),
  ]);

  return (
    <JurnalClient
      jurnals={jurnals}
      kelases={kelases}
      gurus={gurus}
      mapels={mapels}
      absensiHariIni={absensiHariIni}
      canWriteJurnal={canWriteJurnal}
    />
  );
}

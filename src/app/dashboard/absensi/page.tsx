import { requireRole, getUserPermissions } from "@/lib/auth-guard";
import { prisma } from "@/lib/prisma";
import { AbsensiClient } from "@/components/AbsensiClient";

export default async function AbsensiPage() {
  const session = await requireRole("absensi", "read");
  const perms = await getUserPermissions(session.user.role as string);
  const canWriteAbsensi = !!perms.absensi?.write;
  const startOfDay = new Date();
  startOfDay.setHours(0, 0, 0, 0);
  const endOfDay = new Date();
  endOfDay.setHours(23, 59, 59, 999);

  const [kelases, jurusans, mapels, siswas, jamPelajarans, todayAbsensis] = await Promise.all([
    prisma.kelas.findMany({ orderBy: { nama: "asc" } }),
    prisma.jurusan.findMany({ orderBy: { nama: "asc" } }),
    prisma.mapel.findMany({ orderBy: { nama: "asc" } }),
    prisma.siswa.findMany({
      include: {
        kelas: {
          include: { jurusan: true },
        },
      },
      orderBy: { nama: "asc" },
    }),
    prisma.jamPelajaran.findMany({ orderBy: { jamKe: "asc" } }),
    prisma.absensi.findMany({
      where: {
        tanggal: {
          gte: startOfDay,
          lte: endOfDay,
        },
      },
      include: {
        kelas: true,
        detail: {
          include: {
            siswa: true,
          },
        },
      },
    }),
  ]);

  return (
    <AbsensiClient
      kelases={kelases}
      jurusans={jurusans}
      mapels={mapels}
      siswas={siswas}
      jamPelajarans={jamPelajarans}
      todayAbsensis={todayAbsensis}
      canWriteAbsensi={canWriteAbsensi}
    />
  );
}

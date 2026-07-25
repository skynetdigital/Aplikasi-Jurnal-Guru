import { requireRole, getUserPermissions } from "@/lib/auth-guard";
import { prisma } from "@/lib/prisma";
import { getPengaturanSekolah } from "@/app/actions/pengaturan";
import { JadwalClient } from "@/components/JadwalClient";

export const revalidate = 0;

export default async function JadwalPage() {
  const session = await requireRole("kbm", "read");
  const perms = await getUserPermissions(session.user.role as string);
  const canManageJadwal = !!perms.kbm?.manage;
  const canManagePiket = !!perms.piket?.manage;
  const canManageDispensasi = !!perms.piket?.dispensasi;
  const [
    jadwals,
    kelases,
    gurus,
    mapels,
    jamPelajarans,
    guruPiketsRaw,
    siswas,
    dispensasisRaw,
    pengaturan,
  ] = await Promise.all([
    prisma.jadwal.findMany({
      include: {
        kelas: true,
        guru: true,
        mapel: true,
      },
      orderBy: { jamMulai: "asc" },
    }),
    prisma.kelas.findMany({ orderBy: { nama: "asc" } }),
    prisma.guru.findMany({ orderBy: { nama: "asc" } }),
    prisma.mapel.findMany({ orderBy: { nama: "asc" } }),
    prisma.jamPelajaran.findMany({ orderBy: { jamKe: "asc" } }),
    prisma.guruPiket.findMany({
      include: {
        guru: true,
      },
      orderBy: { createdAt: "desc" },
    }),
    prisma.siswa.findMany({
      include: {
        kelas: true,
      },
      orderBy: { nama: "asc" },
    }),
    prisma.dispensasiKesiswaan.findMany({
      include: {
        guruPiket: true,
        penyetuju: true,
      },
      orderBy: { createdAt: "desc" },
    }),
    getPengaturanSekolah(),
  ]);

  // Aggregate Dispensasi dengan data siswa
  const siswaMap = new Map(siswas.map((s) => [s.id, s]));
  const dispensasiList = dispensasisRaw.map((d) => ({
    ...d,
    siswaList: d.siswaIds.map((id) => siswaMap.get(id)).filter(Boolean),
  }));

  return (
    <JadwalClient
      jadwals={jadwals}
      kelases={kelases}
      gurus={gurus}
      mapels={mapels}
      jamPelajarans={jamPelajarans}
      guruPiketList={guruPiketsRaw}
      siswas={siswas}
      dispensasiList={dispensasiList}
      pengaturan={pengaturan}
      canManageJadwal={canManageJadwal}
      canManagePiket={canManagePiket}
      canManageDispensasi={canManageDispensasi}
    />
  );
}

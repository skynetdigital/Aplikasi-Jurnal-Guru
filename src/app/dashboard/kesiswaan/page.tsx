import { requireRole, getUserPermissions } from "@/lib/auth-guard";
import { prisma } from "@/lib/prisma";
import { getPengaturanSekolah } from "@/app/actions/pengaturan";
import { KesiswaanClient } from "@/components/KesiswaanClient";

export const revalidate = 0;

export default async function KesiswaanPage() {
  const session = await requireRole("kbm", "read");
  const perms = await getUserPermissions(session.user.role as string);
  const canManagePiket = !!perms.piket?.manage;
  const canManageDispensasi = !!perms.piket?.dispensasi;
  const [totalSiswa, kelases, jurusans, siswas, dispensasisRaw, pengaturan, absensiSiswaAll, konselingAll, gurus, guruPiketsRaw] = await Promise.all([
    prisma.siswa.count(),
    prisma.kelas.findMany({
      include: {
        waliKelas: true,
        jurusan: true,
      },
      orderBy: { nama: "asc" },
    }),
    prisma.jurusan.findMany({ orderBy: { nama: "asc" } }),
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
    prisma.absensiSiswa.findMany({
      include: {
        siswa: {
          include: {
            kelas: true,
          },
        },
      },
    }),
    prisma.konselingBK.findMany(),
    prisma.guru.findMany({ orderBy: { nama: "asc" } }),
    prisma.guruPiket.findMany({
      include: {
        guru: true,
      },
      orderBy: { createdAt: "desc" },
    }),
  ]);

  // Aggregate Dispensasi dengan data siswa
  const siswaMap = new Map(siswas.map((s) => [s.id, s]));
  const dispensasiList = dispensasisRaw.map((d) => ({
    ...d,
    siswaList: d.siswaIds.map((id) => siswaMap.get(id)).filter(Boolean),
  }));

  // Hitung statistik umum kesiswaan
  const totalAbsensiCount = absensiSiswaAll.length;
  const hadirCount = absensiSiswaAll.filter((a) => a.status === "HADIR").length;
  const tingkatKehadiranPercent = totalAbsensiCount > 0 ? Math.round((hadirCount / totalAbsensiCount) * 100) : 100;

  // Red-Flag Calculation
  const studentAbsenceMap: { [siswaId: string]: { alpa: number; sakitIzin: number } } = {};
  absensiSiswaAll.forEach((a) => {
    if (a.status !== "HADIR") {
      if (!studentAbsenceMap[a.siswaId]) {
        studentAbsenceMap[a.siswaId] = { alpa: 0, sakitIzin: 0 };
      }
      if (a.status === "ALPA") studentAbsenceMap[a.siswaId].alpa += 1;
      else studentAbsenceMap[a.siswaId].sakitIzin += 1;
    }
  });

  const totalRedFlag = Object.values(studentAbsenceMap).filter(
    (item) => item.alpa >= 3 || item.sakitIzin >= 5
  ).length;

  const totalSpBK = konselingAll.filter((k) => k.panggilanOrtu).length;

  // Class Leaderboard Calculation
  const classStatsMap: {
    [kelasId: string]: {
      namaKelas: string;
      waliKelas: string;
      totalSiswa: number;
      hadirCount: number;
      sakitIzinCount: number;
      alpaCount: number;
    };
  } = {};

  kelases.forEach((k) => {
    const classStudentsCount = siswas.filter((s) => s.kelasId === k.id).length;
    classStatsMap[k.id] = {
      namaKelas: k.nama,
      waliKelas: k.waliKelas?.nama || "-",
      totalSiswa: classStudentsCount,
      hadirCount: 0,
      sakitIzinCount: 0,
      alpaCount: 0,
    };
  });

  absensiSiswaAll.forEach((a) => {
    const kId = a.siswa?.kelasId;
    if (kId && classStatsMap[kId]) {
      if (a.status === "HADIR") classStatsMap[kId].hadirCount += 1;
      else if (a.status === "ALPA") classStatsMap[kId].alpaCount += 1;
      else classStatsMap[kId].sakitIzinCount += 1;
    }
  });

  const classLeaderboard = Object.entries(classStatsMap).map(([kelasId, val]) => {
    const totalRec = val.hadirCount + val.sakitIzinCount + val.alpaCount;
    const kehadiranPercent = totalRec > 0 ? Math.round((val.hadirCount / totalRec) * 100) : 100;
    return {
      kelasId,
      ...val,
      kehadiranPercent,
    };
  }).sort((a, b) => b.kehadiranPercent - a.kehadiranPercent || a.alpaCount - b.alpaCount);

  return (
    <KesiswaanClient
      stats={{
        totalSiswa,
        tingkatKehadiranPercent,
        totalRedFlag,
        totalSpBK,
      }}
      classLeaderboard={classLeaderboard}
      dispensasiList={dispensasiList}
      siswas={siswas}
      kelases={kelases}
      jurusans={jurusans}
      gurus={gurus}
      guruPiketList={guruPiketsRaw}
      pengaturan={pengaturan}
      canManagePiket={canManagePiket}
      canManageDispensasi={canManageDispensasi}
    />
  );
}

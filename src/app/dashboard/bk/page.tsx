import { requireRole, getUserPermissions } from "@/lib/auth-guard";
import { prisma } from "@/lib/prisma";
import { getKonselingBKList } from "@/app/actions/bk";
import { getPengaturanSekolah } from "@/app/actions/pengaturan";
import { BkClient } from "@/components/BkClient";

export const revalidate = 0;

export default async function BkPage() {
  const session = await requireRole("bk", "read");
  const perms = await getUserPermissions(session.user.role as string);
  const canManageBk = !!perms.bk?.manage;
  const [konselingList, siswas, kelases, jurusans, pengaturan, absensiDetail] = await Promise.all([
    getKonselingBKList(),
    prisma.siswa.findMany({
      include: {
        kelas: {
          include: {
            jurusan: true,
          },
        },
      },
      orderBy: {
        nama: "asc",
      },
    }),
    prisma.kelas.findMany({
      orderBy: { nama: "asc" },
    }),
    prisma.jurusan.findMany({
      orderBy: { nama: "asc" },
    }),
    getPengaturanSekolah(),
    prisma.absensiSiswa.findMany({
      where: {
        status: { in: ["SAKIT", "IZIN", "ALPA"] },
      },
      include: {
        siswa: {
          include: {
            kelas: true,
          },
        },
      },
    }),
  ]);

  // Red-Flag Calculation
  const studentAbsenceMap: {
    [siswaId: string]: {
      siswa: any;
      alpa: number;
      sakitIzin: number;
    };
  } = {};

  absensiDetail.forEach((item) => {
    const sId = item.siswaId;
    if (!studentAbsenceMap[sId]) {
      studentAbsenceMap[sId] = {
        siswa: item.siswa,
        alpa: 0,
        sakitIzin: 0,
      };
    }
    if (item.status === "ALPA") {
      studentAbsenceMap[sId].alpa += 1;
    } else {
      studentAbsenceMap[sId].sakitIzin += 1;
    }
  });

  const redFlagList = Object.values(studentAbsenceMap).filter(
    (item) => item.alpa >= 3 || item.sakitIzin >= 5
  ).sort((a, b) => b.alpa - a.alpa || b.sakitIzin - a.sakitIzin);

  return (
    <BkClient
      konselingList={konselingList}
      siswas={siswas}
      kelases={kelases}
      jurusans={jurusans}
      redFlagList={redFlagList}
      pengaturan={pengaturan}
      canManageBk={canManageBk}
    />
  );
}

import { requireRole } from "@/lib/auth-guard";
import { prisma } from "@/lib/prisma";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { getPengaturanSekolah } from "@/app/actions/pengaturan";
import { PelanggaranClient } from "@/components/PelanggaranClient";

export const revalidate = 0;

export default async function PelanggaranPage() {
  await requireRole("pelanggaran", "read");
  const session = await getServerSession(authOptions);
  const userRole = session?.user?.role || "GURU";
  const userId = session?.user?.id;

  const [currentGuru, pelanggaranList, siswas, kelases, gurus, pengaturan] = await Promise.all([
    userId ? prisma.guru.findUnique({ where: { userId } }) : null,
    prisma.pelanggaranSiswa.findMany({
      include: {
        siswa: {
          include: {
            kelas: true,
          },
        },
        pelapor: true,
      },
      orderBy: { tanggal: "desc" },
    }),
    prisma.siswa.findMany({
      include: {
        kelas: true,
      },
      orderBy: { nama: "asc" },
    }),
    prisma.kelas.findMany({ orderBy: { nama: "asc" } }),
    prisma.guru.findMany({ orderBy: { nama: "asc" } }),
    getPengaturanSekolah(),
  ]);

  return (
    <PelanggaranClient
      pelanggaranList={pelanggaranList}
      siswas={siswas}
      kelases={kelases}
      gurus={gurus}
      pengaturan={pengaturan}
      userRole={userRole}
      currentGuruId={currentGuru?.id}
    />
  );
}

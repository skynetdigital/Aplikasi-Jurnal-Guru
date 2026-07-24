import { prisma } from "@/lib/prisma";
import { RekapAbsensiClient } from "@/components/RekapAbsensiClient";

export default async function RekapAbsensiPage() {
  const [absensiDetails, kelases, jurusans, pengaturan] = await Promise.all([
    prisma.absensiSiswa.findMany({
      include: {
        siswa: {
          include: { kelas: { include: { jurusan: true } } },
        },
        absensi: true,
      },
      orderBy: { absensi: { tanggal: "desc" } },
    }),
    prisma.kelas.findMany({ orderBy: { nama: "asc" } }),
    prisma.jurusan.findMany({ orderBy: { nama: "asc" } }),
    prisma.pengaturanSekolah.findFirst(),
  ]);

  return (
    <RekapAbsensiClient
      absensiDetails={absensiDetails}
      kelases={kelases}
      jurusans={jurusans}
      pengaturan={pengaturan}
    />
  );
}

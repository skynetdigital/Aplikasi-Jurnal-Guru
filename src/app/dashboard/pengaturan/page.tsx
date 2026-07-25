import { prisma } from "@/lib/prisma";
import { PengaturanClient } from "@/components/PengaturanClient";
import { getHakAksesMatrix } from "@/app/actions/hakAkses";
import { requireAuth } from "@/lib/auth-guard";

export default async function PengaturanPage() {
  const session = await requireAuth();
  if (session.user.role !== "ADMIN") {
    throw new Error("Akses ditolak! Halaman ini khusus untuk Administrator.");
  }

  const [pengaturan, kelases, jurusans, mapels, tahunAjarans, jamPelajarans, hakAksesRes] = await Promise.all([
    prisma.pengaturanSekolah.findFirst(),
    prisma.kelas.findMany({ include: { jurusan: true }, orderBy: { nama: "asc" } }),
    prisma.jurusan.findMany({ orderBy: { nama: "asc" } }),
    prisma.mapel.findMany({ orderBy: { nama: "asc" } }),
    prisma.tahunAjaran.findMany({ orderBy: { createdAt: "desc" } }),
    prisma.jamPelajaran.findMany({ orderBy: { jamKe: "asc" } }),
    getHakAksesMatrix(),
  ]);

  return (
    <PengaturanClient
      pengaturan={pengaturan}
      kelases={kelases}
      jurusans={jurusans}
      mapels={mapels}
      tahunAjarans={tahunAjarans}
      jamPelajarans={jamPelajarans}
      initialMatrix={hakAksesRes.matrix}
    />
  );
}

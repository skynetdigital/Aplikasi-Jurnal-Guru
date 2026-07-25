import { requireRole, getUserPermissions } from "@/lib/auth-guard";
import { prisma } from "@/lib/prisma";
import { Plus, ShieldAlert } from "lucide-react";
import Link from "next/link";
import { ExcelActions } from "@/components/ExcelActions";
import { SiswaFilter } from "@/components/SiswaFilter";
import { SiswaActions } from "@/components/SiswaActions";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";

export default async function SiswaPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; kelas?: string; jurusan?: string }>;
}) {
  const session = await requireRole("kbm", "read");
  const perms = await getUserPermissions(session.user.role as string);
  const canManageSiswa = !!perms.kbm?.manage;
  const userRole = session?.user?.role || "GURU_MAPEL";
  const userId = session?.user?.id;
  const username = session?.user?.username;

  const resolvedSearchParams = await searchParams;
  const query = resolvedSearchParams.q || "";
  const kelasQuery = resolvedSearchParams.kelas || "";
  const jurusanQuery = resolvedSearchParams.jurusan || "";

  // Tentukan scope kelas yang diizinkan untuk guru ini
  let allowedKelasIds: string[] | null = null; // null artinya Bebas/Semua Kelas (Admin/Kepala Sekolah)

  if (userRole !== "ADMIN" && userRole !== "KEPALA_SEKOLAH" && userRole !== "WAKIL_KEPALA_SEKOLAH") {
    // Cari record Guru
    const guru = await prisma.guru.findFirst({
      where: {
        OR: [
          { userId: userId },
          { nip: username },
        ],
      },
      include: {
        kelasWali: true,
        jadwal: true,
      },
    });

    if (guru) {
      const waliKelasIds = guru.kelasWali.map((k) => k.id);
      const mengajarKelasIds = guru.jadwal.map((j) => j.kelasId);
      allowedKelasIds = Array.from(new Set([...waliKelasIds, ...mengajarKelasIds]));
    } else {
      allowedKelasIds = [];
    }
  }

  // Filter where Prisma
  const whereClause: any = {
    AND: [
      allowedKelasIds !== null ? { kelasId: { in: allowedKelasIds } } : {},
      query
        ? {
            OR: [
              { nama: { contains: query, mode: "insensitive" } },
              { nisn: { contains: query, mode: "insensitive" } },
            ],
          }
        : {},
      kelasQuery ? { kelasId: kelasQuery } : {},
      jurusanQuery ? { kelas: { jurusan: { kode: jurusanQuery } } } : {},
    ],
  };

  // Query Data Siswa
  const siswas = await prisma.siswa.findMany({
    where: whereClause,
    include: {
      kelas: {
        include: {
          jurusan: true,
        },
      },
    },
    orderBy: { nama: "asc" },
  });

  // Query master Data untuk Filter (hanya kelas yang relevan untuk guru ini)
  const [kelases, jurusans] = await Promise.all([
    prisma.kelas.findMany({
      where: allowedKelasIds !== null ? { id: { in: allowedKelasIds } } : {},
      orderBy: { nama: "asc" },
    }),
    prisma.jurusan.findMany({ orderBy: { nama: "asc" } }),
  ]);

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Data Siswa</h1>
          <p className="text-gray-500 text-sm mt-1">Kelola data siswa, NIS/NISN, Kelas, dan Jurusan.</p>
        </div>
        <div className="flex items-center gap-3 w-full sm:w-auto">
          <ExcelActions type="siswa" />
          {canManageSiswa && (
            <Link
              href="/dashboard/siswa/tambah"
              className="flex-1 sm:flex-none items-center justify-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-xl hover:bg-blue-700 transition-colors shadow-sm shadow-blue-200 text-sm font-medium flex"
            >
              <Plus size={16} />
              Tambah Siswa
            </Link>
          )}
        </div>
      </div>

      {/* Filter Component */}
      <SiswaFilter kelases={kelases} jurusans={jurusans} />

      {/* Tabel Data Siswa */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm text-gray-600">
            <thead className="bg-gray-50 text-gray-700 text-xs uppercase font-semibold">
              <tr>
                <th className="px-6 py-4">No</th>
                <th className="px-6 py-4">Nama Lengkap</th>
                <th className="px-6 py-4">NIS / NISN</th>
                <th className="px-6 py-4">Kelas</th>
                <th className="px-6 py-4">Jurusan</th>
                <th className="px-6 py-4 text-center">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {siswas.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-6 py-8 text-center text-gray-400">
                    Tidak ada data siswa ditemukan
                  </td>
                </tr>
              ) : (
                siswas.map((siswa, idx) => (
                  <tr key={siswa.id} className="hover:bg-gray-50/50 transition-colors">
                    <td className="px-6 py-4 font-medium text-gray-900">{idx + 1}</td>
                    <td className="px-6 py-4 font-medium text-gray-900">{siswa.nama}</td>
                    <td className="px-6 py-4">{siswa.nisn}</td>
                    <td className="px-6 py-4">
                      {siswa.kelas ? (
                        <span className="px-2.5 py-1 bg-blue-50 text-blue-700 text-xs font-semibold rounded-lg">
                          {siswa.kelas.nama}
                        </span>
                      ) : (
                        <span className="text-gray-400 italic text-xs">Belum set</span>
                      )}
                    </td>
                    <td className="px-6 py-4">
                      {siswa.kelas?.jurusan ? (
                        <span className="px-2.5 py-1 bg-cyan-50 text-cyan-700 text-xs font-semibold rounded-lg">
                          {siswa.kelas.jurusan.nama}
                        </span>
                      ) : (
                        <span className="text-gray-400 italic text-xs">-</span>
                      )}
                    </td>
                    <td className="px-6 py-4 text-center">
                      <div className="flex items-center justify-center">
                        <SiswaActions siswa={siswa} kelases={kelases} canManageSiswa={canManageSiswa} />
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

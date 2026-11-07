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
    <div className="space-y-5 sm:space-y-6 animate-in fade-in duration-300">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 sm:gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900 dark:text-white tracking-tight">Data Siswa</h1>
          <p className="text-slate-500 dark:text-slate-400 text-xs sm:text-sm mt-0.5">Kelola data siswa, NIS/NISN, Kelas, dan Jurusan.</p>
        </div>
        <div className="flex items-center gap-2.5 w-full sm:w-auto">
          <ExcelActions type="siswa" />
          {canManageSiswa && (
            <Link
              href="/dashboard/siswa/tambah"
              className="flex-1 sm:flex-none items-center justify-center gap-2 px-5 h-11 bg-blue-600 hover:bg-blue-700 text-white rounded-full transition-all shadow-md shadow-blue-500/20 text-xs sm:text-sm font-bold flex active:scale-95"
            >
              <Plus size={16} />
              Tambah Siswa
            </Link>
          )}
        </div>
      </div>

      {/* Filter Component */}
      <SiswaFilter kelases={kelases} jurusans={jurusans} />

      {/* MOBILE VIEW (< sm): Responsive M3 Student Cards */}
      <div className="block sm:hidden space-y-2.5">
        {siswas.length === 0 ? (
          <div className="bg-white dark:bg-slate-900 rounded-2xl p-8 text-center text-slate-400 border border-slate-200/80 dark:border-slate-800">
            Tidak ada data siswa ditemukan
          </div>
        ) : (
          siswas.map((siswa, idx) => (
            <div
              key={siswa.id}
              className="bg-white dark:bg-slate-900 p-3.5 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-xs flex items-center justify-between gap-3 transition-colors"
            >
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2 mb-0.5">
                  <span className="text-[10px] font-bold text-slate-400">#{idx + 1}</span>
                  <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400">NISN: {siswa.nisn || "-"}</span>
                </div>
                <h3 className="text-sm font-bold text-slate-900 dark:text-white truncate">
                  {siswa.nama}
                </h3>
                <div className="flex items-center gap-1.5 mt-1.5 flex-wrap">
                  {siswa.kelas ? (
                    <span className="px-2 py-0.5 bg-blue-50 dark:bg-blue-950 text-blue-700 dark:text-blue-300 text-[10px] font-bold rounded-lg">
                      {siswa.kelas.nama}
                    </span>
                  ) : (
                    <span className="text-slate-400 italic text-[10px]">Belum set kelas</span>
                  )}
                  {siswa.kelas?.jurusan && (
                    <span className="px-2 py-0.5 bg-cyan-50 dark:bg-cyan-950 text-cyan-700 dark:text-cyan-300 text-[10px] font-bold rounded-lg">
                      {siswa.kelas.jurusan.kode || siswa.kelas.jurusan.nama}
                    </span>
                  )}
                </div>
              </div>

              <div className="shrink-0 flex items-center">
                <SiswaActions siswa={siswa} kelases={kelases} canManageSiswa={canManageSiswa} />
              </div>
            </div>
          ))
        )}
      </div>

      {/* DESKTOP VIEW (>= sm): Table */}
      <div className="hidden sm:block bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-xs overflow-hidden transition-colors">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm text-slate-600 dark:text-slate-300">
            <thead className="bg-slate-50 dark:bg-slate-800/60 text-slate-700 dark:text-slate-200 text-xs uppercase font-semibold">
              <tr>
                <th className="px-6 py-4">No</th>
                <th className="px-6 py-4">Nama Lengkap</th>
                <th className="px-6 py-4">NIS / NISN</th>
                <th className="px-6 py-4">Kelas</th>
                <th className="px-6 py-4">Jurusan</th>
                <th className="px-6 py-4 text-center">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {siswas.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-6 py-8 text-center text-slate-400">
                    Tidak ada data siswa ditemukan
                  </td>
                </tr>
              ) : (
                siswas.map((siswa, idx) => (
                  <tr key={siswa.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/50 transition-colors">
                    <td className="px-6 py-4 font-medium text-slate-900 dark:text-white">{idx + 1}</td>
                    <td className="px-6 py-4 font-semibold text-slate-900 dark:text-white">{siswa.nama}</td>
                    <td className="px-6 py-4">{siswa.nisn || "-"}</td>
                    <td className="px-6 py-4">
                      {siswa.kelas ? (
                        <span className="px-2.5 py-1 bg-blue-50 dark:bg-blue-950 text-blue-700 dark:text-blue-300 text-xs font-semibold rounded-lg">
                          {siswa.kelas.nama}
                        </span>
                      ) : (
                        <span className="text-slate-400 italic text-xs">Belum set</span>
                      )}
                    </td>
                    <td className="px-6 py-4">
                      {siswa.kelas?.jurusan ? (
                        <span className="px-2.5 py-1 bg-cyan-50 dark:bg-cyan-950 text-cyan-700 dark:text-cyan-300 text-xs font-semibold rounded-lg">
                          {siswa.kelas.jurusan.nama}
                        </span>
                      ) : (
                        <span className="text-slate-400 italic text-xs">-</span>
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

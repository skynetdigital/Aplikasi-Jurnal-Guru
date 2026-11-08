import { requireRole, getUserPermissions } from "@/lib/auth-guard";
import { prisma } from "@/lib/prisma";
import { Plus } from "lucide-react";
import Link from "next/link";
import { ExcelActions } from "@/components/ExcelActions";
import { GuruFilter } from "@/components/GuruFilter";
import { GuruActions } from "@/components/GuruActions";

export default async function GuruPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; mapel?: string }>;
}) {
  const session = await requireRole("kbm", "read");
  const perms = await getUserPermissions(session.user.role as string);
  const canManageGuru = !!perms.kbm?.manage;
  const resolvedSearchParams = await searchParams;
  const query = resolvedSearchParams.q || "";
  const mapelQuery = resolvedSearchParams.mapel || "";

  // Query Data Guru
  const gurus = await prisma.guru.findMany({
    where: {
      AND: [
        query
          ? {
              OR: [
                { nama: { contains: query, mode: "insensitive" } },
                { nip: { contains: query, mode: "insensitive" } },
              ],
            }
          : {},
        mapelQuery
          ? {
              jadwal: {
                some: { mapelId: mapelQuery },
              },
            }
          : {},
      ],
    },
    include: {
      user: {
        select: {
          id: true,
          username: true,
          name: true,
          role: true,
          mustChangePassword: true,
        },
      },
      jadwal: {
        include: {
          mapel: true,
        },
      },
    },
    orderBy: { nama: "asc" },
  });

  // Query Master Mapel
  const mapels = await prisma.mapel.findMany({ orderBy: { nama: "asc" } });

  return (
    <div className="space-y-5 sm:space-y-6 animate-in fade-in duration-300">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 sm:gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900 dark:text-gray-100 tracking-tight">Data Guru</h1>
          <p className="text-slate-500 dark:text-slate-400 text-xs sm:text-sm mt-0.5">Kelola data guru, NIP/NIY, Mapel diampu, dan Role akses.</p>
        </div>
        <div className="flex items-center gap-2.5 w-full sm:w-auto">
          <ExcelActions type="guru" />
          {canManageGuru && (
            <Link
              href="/dashboard/guru/tambah"
              className="flex-1 sm:flex-none items-center justify-center gap-2 px-5 h-11 bg-blue-600 hover:bg-blue-700 text-white rounded-full transition-all shadow-md shadow-blue-500/20 text-xs sm:text-sm font-bold flex active:scale-95"
            >
              <Plus size={16} />
              Tambah Guru
            </Link>
          )}
        </div>
      </div>

      {/* Filter Component */}
      <GuruFilter mapels={mapels} />

      {/* MOBILE VIEW (< sm): Responsive M3 Teacher Cards */}
      <div className="block sm:hidden space-y-2.5">
        {gurus.length === 0 ? (
          <div className="bg-white dark:bg-slate-900 rounded-2xl p-8 text-center text-slate-400 border border-slate-200/80 dark:border-slate-800">
            Tidak ada data guru ditemukan
          </div>
        ) : (
          gurus.map((guru, idx) => {
            const mapelNames = Array.from(new Set(guru.jadwal.map((j) => j.mapel.nama)));
            return (
              <div
                key={guru.id}
                className="bg-white dark:bg-slate-900 p-3.5 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-xs flex items-center justify-between gap-3 transition-colors"
              >
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2 mb-0.5">
                    <span className="text-[10px] font-bold text-slate-400">#{idx + 1}</span>
                    <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400">NIP: {guru.nip || "-"}</span>
                  </div>
                  <h3 className="text-sm font-bold text-slate-900 dark:text-white truncate">
                    {guru.nama}
                  </h3>
                  <div className="flex items-center gap-1.5 mt-1.5 flex-wrap">
                    <span className="px-2 py-0.5 bg-cyan-50 dark:bg-cyan-950 text-cyan-700 dark:text-cyan-300 text-[10px] font-bold rounded-lg">
                      {guru.user?.role || "GURU_MAPEL"}
                    </span>
                    {mapelNames.length > 0 ? (
                      mapelNames.map((m, i) => (
                        <span key={i} className="px-2 py-0.5 bg-blue-50 dark:bg-blue-950 text-blue-700 dark:text-blue-300 text-[10px] font-bold rounded-lg truncate max-w-[140px]">
                          {m}
                        </span>
                      ))
                    ) : (
                      <span className="text-slate-400 italic text-[10px]">Belum set mapel</span>
                    )}
                  </div>
                </div>

                <div className="shrink-0 flex items-center">
                  <GuruActions guru={guru} canManageGuru={canManageGuru} />
                </div>
              </div>
            );
          })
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
                <th className="px-6 py-4">NIP / NIY</th>
                <th className="px-6 py-4">Mapel Diampu</th>
                <th className="px-6 py-4">Role Akses</th>
                <th className="px-6 py-4 text-center">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {gurus.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-6 py-8 text-center text-slate-400">
                    Tidak ada data guru ditemukan
                  </td>
                </tr>
              ) : (
                gurus.map((guru, idx) => {
                  const mapelNames = Array.from(new Set(guru.jadwal.map((j) => j.mapel.nama)));
                  return (
                    <tr key={guru.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/50 transition-colors">
                      <td className="px-6 py-4 font-medium text-slate-900 dark:text-gray-100">{idx + 1}</td>
                      <td className="px-6 py-4 font-semibold text-slate-900 dark:text-gray-100">{guru.nama}</td>
                      <td className="px-6 py-4">{guru.nip || "-"}</td>
                      <td className="px-6 py-4">
                        {mapelNames.length > 0 ? (
                          <div className="flex flex-wrap gap-1">
                            {mapelNames.map((m, i) => (
                              <span key={i} className="px-2 py-0.5 bg-blue-50 dark:bg-blue-900/30 text-blue-700 dark:text-blue-400 text-xs rounded-md">
                                {m}
                              </span>
                            ))}
                          </div>
                        ) : (
                          <span className="text-slate-400 italic text-xs">Belum set</span>
                        )}
                      </td>
                      <td className="px-6 py-4">
                        <span className="px-2.5 py-1 bg-cyan-50 dark:bg-cyan-900/30 text-cyan-700 dark:text-cyan-400 text-xs font-semibold rounded-lg">
                          {guru.user?.role || "GURU_MAPEL"}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-center">
                        <div className="flex items-center justify-center">
                          <GuruActions guru={guru} canManageGuru={canManageGuru} />
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

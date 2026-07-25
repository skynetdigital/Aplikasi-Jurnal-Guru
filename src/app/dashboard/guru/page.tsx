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
      user: true,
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
    <div className="space-y-6 animate-in fade-in duration-500">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100">Data Guru</h1>
          <p className="text-gray-500 dark:text-gray-400 text-sm mt-1">Kelola data guru, NIP/NIY, Mapel diampu, dan Role akses.</p>
        </div>
        <div className="flex items-center gap-3 w-full sm:w-auto">
          <ExcelActions type="guru" />
          {canManageGuru && (
            <Link
              href="/dashboard/guru/tambah"
              className="flex-1 sm:flex-none items-center justify-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-xl hover:bg-blue-700 transition-colors shadow-sm shadow-blue-200 text-sm font-medium flex"
            >
              <Plus size={16} />
              Tambah Guru
            </Link>
          )}
        </div>
      </div>

      {/* Filter Component */}
      <GuruFilter mapels={mapels} />

      {/* Tabel Data Guru */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-gray-100 dark:border-slate-800 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm text-gray-600 dark:text-gray-300">
            <thead className="bg-gray-50 dark:bg-slate-800 text-gray-700 dark:text-gray-200 text-xs uppercase font-semibold">
              <tr>
                <th className="px-6 py-4">No</th>
                <th className="px-6 py-4">Nama Lengkap</th>
                <th className="px-6 py-4">NIP / NIY</th>
                <th className="px-6 py-4">Mapel Diampu</th>
                <th className="px-6 py-4">Role Akses</th>
                <th className="px-6 py-4 text-center">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {gurus.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-6 py-8 text-center text-gray-400">
                    Tidak ada data guru ditemukan
                  </td>
                </tr>
              ) : (
                gurus.map((guru, idx) => {
                  const mapelNames = Array.from(new Set(guru.jadwal.map((j) => j.mapel.nama)));
                  return (
                    <tr key={guru.id} className="hover:bg-gray-50 dark:hover:bg-slate-800 dark:bg-slate-800/50 transition-colors">
                      <td className="px-6 py-4 font-medium text-gray-900 dark:text-gray-100">{idx + 1}</td>
                      <td className="px-6 py-4 font-medium text-gray-900 dark:text-gray-100">{guru.nama}</td>
                      <td className="px-6 py-4">{guru.nip}</td>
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
                          <span className="text-gray-400 italic text-xs">Belum set</span>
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

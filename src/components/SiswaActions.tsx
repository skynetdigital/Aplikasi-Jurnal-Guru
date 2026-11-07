"use client";

import { useState } from "react";
import { Trash2, Edit, Loader2 } from "lucide-react";
import { deleteSiswa, updateSiswa } from "@/app/actions/siswa";
import { toast } from "sonner";

interface SiswaActionsProps {
  siswa: {
    id: string;
    nama: string;
    nisn: string;
    kelasId: string | null;
  };
  kelases: { id: string; nama: string }[];
  canManageSiswa?: boolean;
}

export function SiswaActions({ siswa, kelases, canManageSiswa = false }: SiswaActionsProps) {
  const [isDeleting, setIsDeleting] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [loading, setLoading] = useState(false);
  const canManage = canManageSiswa;

  const [form, setForm] = useState({
    nama: siswa.nama,
    nisn: siswa.nisn,
    kelasId: siswa.kelasId || "",
  });

  const handleDelete = async () => {
    if (confirm(`Yakin ingin menghapus siswa "${siswa.nama}"?`)) {
      setIsDeleting(true);
      const res = await deleteSiswa(siswa.id);
      setIsDeleting(false);
      if (res.error) toast.error(res.error);
    }
  };

  const handleUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    const formData = new FormData();
    formData.append("nama", form.nama);
    formData.append("nisn", form.nisn);
    formData.append("kelasId", form.kelasId);

    const res = await updateSiswa(siswa.id, formData);
    setLoading(false);

    if (res.error) {
      toast.error(res.error);
    } else {
      setIsEditing(false);
    }
  };

  return (
    <>
      <div className="flex items-center gap-2">
        {canManage && (
          <button
            onClick={() => setIsEditing(true)}
            className="p-1.5 text-gray-500 dark:text-gray-400 hover:text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-900/30 rounded-lg transition-colors"
            title="Edit Siswa"
            aria-label="Edit Siswa"
          >
            <Edit size={16} />
          </button>
        )}

        {canManage && (
          <button
            onClick={handleDelete}
            disabled={isDeleting}
            className="p-1.5 text-gray-500 dark:text-gray-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-900/30 rounded-lg transition-colors disabled:opacity-50"
            title="Hapus Siswa"
            aria-label="Hapus Siswa"
          >
            {isDeleting ? <Loader2 size={16} className="animate-spin text-rose-600" /> : <Trash2 size={16} />}
          </button>
        )}
      </div>

      {/* Modal Edit Siswa (M3 Mobile-First Bottom Sheet / Dialog) */}
      {isEditing && canManage && (
        <div className="fixed inset-0 bg-slate-950/50 backdrop-blur-sm z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 animate-in fade-in duration-200">
          <div 
            className="bg-white dark:bg-slate-900 rounded-t-[28px] sm:rounded-3xl p-5 sm:p-6 max-w-md w-full shadow-2xl space-y-4 border-t sm:border border-slate-200/80 dark:border-slate-800 animate-in slide-in-from-bottom sm:zoom-in-95 duration-200"
            style={{ paddingBottom: "env(safe-area-inset-bottom, 0px)" }}
          >
            {/* Mobile Drag Indicator */}
            <div className="w-full flex justify-center pt-1 pb-1 sm:hidden">
              <div className="w-10 h-1 bg-slate-300 dark:bg-slate-700 rounded-full" />
            </div>

            <div className="flex items-center justify-between">
              <h3 className="text-base sm:text-lg font-bold text-slate-900 dark:text-gray-100">Edit Data Siswa</h3>
              <button
                type="button"
                onClick={() => setIsEditing(false)}
                className="p-1.5 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleUpdate} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-gray-700 dark:text-gray-200 mb-1">Nama Lengkap</label>
                <input
                  type="text"
                  required
                  value={form.nama}
                  onChange={(e) => setForm({ ...form, nama: e.target.value })}
                  className="w-full px-3.5 h-11 bg-gray-50 dark:bg-slate-800 border border-gray-200 dark:border-slate-700 rounded-2xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-700 dark:text-gray-200 mb-1">NISN / NIS</label>
                <input
                  type="text"
                  required
                  value={form.nisn}
                  onChange={(e) => setForm({ ...form, nisn: e.target.value })}
                  className="w-full px-3.5 h-11 bg-gray-50 dark:bg-slate-800 border border-gray-200 dark:border-slate-700 rounded-2xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-700 dark:text-gray-200 mb-1">Kelas</label>
                <select
                  value={form.kelasId}
                  onChange={(e) => setForm({ ...form, kelasId: e.target.value })}
                  className="w-full px-3.5 h-11 bg-gray-50 dark:bg-slate-800 border border-gray-200 dark:border-slate-700 rounded-2xl text-sm text-gray-700 dark:text-gray-200 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all"
                >
                  <option value="">-- Pilih Kelas --</option>
                  {kelases.map((k) => (
                    <option key={k.id} value={k.id}>
                      {k.nama}
                    </option>
                  ))}
                </select>
              </div>

              <div className="pt-3 flex items-center justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() => setIsEditing(false)}
                  className="px-5 py-2.5 bg-gray-100 hover:bg-gray-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-gray-700 dark:text-gray-200 rounded-full text-xs sm:text-sm font-semibold transition-all active:scale-95"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={loading}
                  className="px-6 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-full text-xs sm:text-sm font-bold shadow-md shadow-blue-500/25 transition-all flex items-center gap-2 disabled:opacity-50 active:scale-95"
                >
                  {loading && <Loader2 size={16} className="animate-spin" />}
                  Simpan Perubahan
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}

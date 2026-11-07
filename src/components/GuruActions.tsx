"use client";

import { useState } from "react";
import { Trash2, Edit, Loader2 } from "lucide-react";
import { deleteGuru, updateGuru } from "@/app/actions/guru";
import { toast } from "sonner";

interface GuruActionsProps {
  guru: {
    id: string;
    nama: string;
    nip: string;
    user?: {
      role: string;
    } | null;
  };
  canManageGuru?: boolean;
}

export function GuruActions({ guru, canManageGuru = false }: GuruActionsProps) {
  const [isDeleting, setIsDeleting] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [loading, setLoading] = useState(false);
  const canManage = canManageGuru;

  const [form, setForm] = useState({
    nama: guru.nama,
    nip: guru.nip,
    role: guru.user?.role || "GURU_MAPEL",
    password: "",
  });

  const handleDelete = async () => {
    if (confirm(`Yakin ingin menghapus guru "${guru.nama}"?`)) {
      setIsDeleting(true);
      const res = await deleteGuru(guru.id);
      setIsDeleting(false);
      if (res.error) toast.error(res.error);
      else toast.success("Guru berhasil dihapus");
    }
  };

  const handleUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    const formData = new FormData();
    formData.append("nama", form.nama);
    formData.append("nip", form.nip);
    formData.append("role", form.role);
    if (form.password) {
      formData.append("password", form.password);
    }

    const res = await updateGuru(guru.id, formData);
    setLoading(false);

    if (res.error) {
      toast.error(res.error);
    } else {
      toast.success("Data guru berhasil diperbarui");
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
            title="Edit Guru"
            aria-label="Edit Guru"
          >
            <Edit size={16} />
          </button>
        )}

        {canManage && (
          <button
            onClick={handleDelete}
            disabled={isDeleting}
            className="p-1.5 text-gray-500 dark:text-gray-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-900/30 rounded-lg transition-colors disabled:opacity-50"
            title="Hapus Guru"
            aria-label="Hapus Guru"
          >
            {isDeleting ? <Loader2 size={16} className="animate-spin text-rose-600" /> : <Trash2 size={16} />}
          </button>
        )}
      </div>

      {/* Modal Edit Guru (M3 Mobile-First Bottom Sheet / Dialog) */}
      {isEditing && canManage && (
        <div className="fixed inset-0 bg-slate-950/50 backdrop-blur-sm z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 animate-in fade-in duration-200">
          <div 
            className="bg-white dark:bg-slate-900 rounded-t-[28px] sm:rounded-3xl p-5 sm:p-6 max-w-md w-full shadow-2xl space-y-4 border-t sm:border border-slate-200/80 dark:border-slate-800 animate-in slide-in-from-bottom sm:zoom-in-95 duration-200 max-h-[90vh] overflow-y-auto"
            style={{ paddingBottom: "env(safe-area-inset-bottom, 0px)" }}
          >
            {/* Mobile Drag Indicator */}
            <div className="w-full flex justify-center pt-1 pb-1 sm:hidden">
              <div className="w-10 h-1 bg-slate-300 dark:bg-slate-700 rounded-full" />
            </div>

            <div className="flex items-center justify-between">
              <h3 className="text-base sm:text-lg font-bold text-slate-900 dark:text-gray-100">Edit Data Guru</h3>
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
                <label className="block text-xs font-semibold text-gray-700 dark:text-gray-200 mb-1">NIP / NIY</label>
                <input
                  type="text"
                  required
                  value={form.nip}
                  onChange={(e) => setForm({ ...form, nip: e.target.value })}
                  className="w-full px-3.5 h-11 bg-gray-50 dark:bg-slate-800 border border-gray-200 dark:border-slate-700 rounded-2xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-700 dark:text-gray-200 mb-1">Reset Password (Opsional)</label>
                <input
                  type="text"
                  name="password"
                  value={form.password || ""}
                  onChange={(e) => setForm({ ...form, password: e.target.value })}
                  placeholder="Ketik password baru untuk reset"
                  className="w-full px-3.5 h-11 bg-gray-50 dark:bg-slate-800 border border-gray-200 dark:border-slate-700 rounded-2xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all"
                />
                <p className="text-[10px] text-gray-500 dark:text-gray-400 mt-1">Kosongkan jika tidak ingin mengubah password. Jika diisi, guru akan dipaksa mengganti password saat login kembali.</p>
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-700 dark:text-gray-200 mb-1">Role Akses Pengguna</label>
                <select
                  value={form.role}
                  onChange={(e) => setForm({ ...form, role: e.target.value })}
                  className="w-full px-3.5 h-11 bg-gray-50 dark:bg-slate-800 border border-gray-200 dark:border-slate-700 rounded-2xl text-sm font-semibold text-gray-800 dark:text-gray-200 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all"
                >
                  <option value="GURU_MAPEL">GURU_MAPEL (Guru Mata Pelajaran)</option>
                  <option value="WALI_KELAS">WALI_KELAS (Wali Kelas)</option>
                  <option value="GURU_PIKET">GURU_PIKET (Guru Piket)</option>
                  <option value="GURU_BK">GURU_BK (Guru BK / Konseling)</option>
                  <option value="PEMBINA_EKSTRA">PEMBINA_EKSTRA (Pembina Ekstrakurikuler)</option>
                  <option value="WAKA_KURIKULUM">WAKA_KURIKULUM (Wakil Kepala Bidang Kurikulum)</option>
                  <option value="STAF_KURIKULUM">STAF_KURIKULUM (Staf Bidang Kurikulum)</option>
                  <option value="WAKA_KESISWAAN">WAKA_KESISWAAN (Wakil Kepala Bidang Kesiswaan)</option>
                  <option value="WAKA_SARPRAS">WAKA_SARPRAS (Wakil Kepala Bidang Sarpras)</option>
                  <option value="WAKIL_KEPALA_SEKOLAH">WAKIL_KEPALA_SEKOLAH (Wakil Kepala Sekolah)</option>
                  <option value="KEPALA_SEKOLAH">KEPALA_SEKOLAH (Kepala Sekolah)</option>
                  <option value="ADMIN">ADMIN (Administrator)</option>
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

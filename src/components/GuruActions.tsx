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

      {/* Modal Edit Guru */}
      {isEditing && canManage && (
        <div className="fixed inset-0 bg-black/40 dark:bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-in fade-in">
          <div className="bg-white dark:bg-slate-900 rounded-2xl p-6 max-w-md w-full shadow-2xl space-y-5">
            <h3 className="text-lg font-bold text-gray-900 dark:text-gray-100">Edit Data Guru</h3>

            <form onSubmit={handleUpdate} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-gray-700 dark:text-gray-200 mb-1">Nama Lengkap</label>
                <input
                  type="text"
                  required
                  value={form.nama}
                  onChange={(e) => setForm({ ...form, nama: e.target.value })}
                  className="w-full px-3.5 py-2 bg-gray-50 dark:bg-slate-800 border border-gray-200 dark:border-slate-700 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-700 dark:text-gray-200 mb-1">NIP / NIY</label>
                <input
                  type="text"
                  required
                  value={form.nip}
                  onChange={(e) => setForm({ ...form, nip: e.target.value })}
                  className="w-full px-3.5 py-2 bg-gray-50 dark:bg-slate-800 border border-gray-200 dark:border-slate-700 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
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
                  className="w-full px-3.5 py-2 bg-gray-50 dark:bg-slate-800 border border-gray-200 dark:border-slate-700 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
                />
                <p className="text-[10px] text-gray-500 dark:text-gray-400 mt-1">Kosongkan jika tidak ingin mengubah password. Jika diisi, guru akan dipaksa mengganti password saat login kembali.</p>
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-700 dark:text-gray-200 mb-1">Role Akses Pengguna</label>
                <select
                  value={form.role}
                  onChange={(e) => setForm({ ...form, role: e.target.value })}
                  className="w-full px-3.5 py-2 bg-gray-50 dark:bg-slate-800 border border-gray-200 dark:border-slate-700 rounded-xl text-sm font-semibold text-gray-800 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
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

              <div className="pt-3 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsEditing(false)}
                  className="px-4 py-2 bg-gray-100 dark:bg-slate-800 text-gray-700 dark:text-gray-200 rounded-xl text-sm font-medium hover:bg-gray-200 dark:hover:bg-slate-700 transition-colors"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={loading}
                  className="px-4 py-2 bg-blue-600 text-white rounded-xl text-sm font-medium hover:bg-blue-700 transition-colors flex items-center gap-2 disabled:opacity-50"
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

"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createGuru } from "@/app/actions/guru";
import Link from "next/link";
import { ArrowLeft, Save, Loader2 } from "lucide-react";

export default function TambahGuruPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    const formData = new FormData(e.currentTarget);
    const res = await createGuru(formData);

    if (res?.error) {
      setError(res.error);
      setLoading(false);
    } else {
      router.push("/dashboard/guru");
      router.refresh();
    }
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-500 max-w-2xl mx-auto pb-12">
      <div className="flex items-center gap-3">
        <Link 
          href="/dashboard/guru"
          className="w-11 h-11 flex items-center justify-center rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors text-slate-600 dark:text-slate-300 active:scale-95 touch-target"
          aria-label="Kembali"
        >
          <ArrowLeft size={20} />
        </Link>
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white">Tambah Data Guru</h1>
          <p className="text-slate-500 dark:text-slate-400 text-xs sm:text-sm mt-0.5">Masukkan informasi guru baru ke dalam sistem.</p>
        </div>
      </div>

      <div className="bg-white dark:bg-slate-900 rounded-[28px] shadow-sm border border-slate-200/80 dark:border-slate-800 p-5 sm:p-8">
        {error && (
          <div className="bg-rose-50 dark:bg-rose-950/40 text-rose-700 dark:text-rose-300 p-4 rounded-2xl text-sm mb-6 border border-rose-200 dark:border-rose-900/50">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">Nama Lengkap Guru</label>
            <input 
              type="text" 
              name="nama"
              required
              placeholder="Contoh: Budi Santoso, S.Pd"
              className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 rounded-2xl text-sm font-medium text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">NIP / NIY</label>
            <input 
              type="text" 
              name="nip"
              required
              placeholder="Masukkan NIP atau Nomor Induk Yayasan"
              className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 rounded-2xl text-sm font-medium text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">Password Awal (Opsional)</label>
            <input 
              type="text" 
              name="password"
              placeholder="Biarkan kosong untuk default: 123456"
              className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 rounded-2xl text-sm font-medium text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all"
            />
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1.5">Guru dapat mengganti password ini saat login pertama kali.</p>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">Role Akses Pengguna</label>
            <select
              name="role"
              defaultValue="GURU_MAPEL"
              className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 rounded-2xl text-sm font-medium text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all"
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
              <option value="WAKIL_KEPALA_SEKOLAH">WAKIL_KEPALA_SEKOLAH (Wakil Headmaster)</option>
              <option value="KEPALA_SEKOLAH">KEPALA_SEKOLAH (Headmaster)</option>
              <option value="ADMIN">ADMIN (Administrator)</option>
            </select>
          </div>

          <div className="pt-4 flex flex-col-reverse sm:flex-row gap-3">
            <Link 
              href="/dashboard/guru"
              className="flex-1 py-3 text-center bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 rounded-full transition-colors text-sm font-semibold active:scale-[0.98] touch-target"
            >
              Batal
            </Link>
            <button 
              type="submit" 
              disabled={loading}
              className="flex-[2] flex items-center justify-center gap-2 py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-full transition-all shadow-sm shadow-blue-200 dark:shadow-none text-sm font-bold disabled:opacity-60 active:scale-[0.98] touch-target"
            >
              {loading ? <Loader2 size={18} className="animate-spin" /> : <Save size={18} />}
              {loading ? "Menyimpan..." : "Simpan Data Guru"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

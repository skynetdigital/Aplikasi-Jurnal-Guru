"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createSiswa } from "@/app/actions/siswa";
import Link from "next/link";
import { ArrowLeft, Save, Loader2 } from "lucide-react";

interface TambahSiswaClientProps {
  kelases: any[];
}

export function TambahSiswaClient({ kelases }: TambahSiswaClientProps) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    const formData = new FormData(e.currentTarget);
    const res = await createSiswa(formData);

    if (res?.error) {
      setError(res.error);
      setLoading(false);
    } else {
      router.push("/dashboard/siswa");
      router.refresh();
    }
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-500 max-w-2xl mx-auto pb-12">
      <div className="flex items-center gap-3">
        <Link
          href="/dashboard/siswa"
          className="w-11 h-11 flex items-center justify-center rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors text-slate-600 dark:text-slate-300 active:scale-95 touch-target"
          aria-label="Kembali"
        >
          <ArrowLeft size={20} />
        </Link>
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white">Tambah Data Siswa</h1>
          <p className="text-slate-500 dark:text-slate-400 text-xs sm:text-sm mt-0.5">Masukkan informasi siswa baru ke dalam sistem.</p>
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
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">Nama Lengkap Siswa</label>
            <input
              type="text"
              name="nama"
              required
              placeholder="Contoh: Ahmad Budi"
              className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 rounded-2xl text-sm font-medium text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">NIS / NISN</label>
            <input
              type="text"
              name="nisn"
              required
              placeholder="Masukkan nomor induk siswa"
              className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 rounded-2xl text-sm font-medium text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">Pilih Kelas & Jurusan</label>
            <select
              name="kelasId"
              className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 rounded-2xl text-sm font-medium text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all"
            >
              <option value="">-- Pilih Kelas (Opsional) --</option>
              {kelases.map((k) => (
                <option key={k.id} value={k.id}>
                  {k.nama} {k.jurusan?.kode ? `(${k.jurusan.kode})` : ""}
                </option>
              ))}
            </select>
          </div>

          <div className="pt-4 flex flex-col-reverse sm:flex-row gap-3">
            <Link
              href="/dashboard/siswa"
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
              {loading ? "Menyimpan..." : "Simpan Data Siswa"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

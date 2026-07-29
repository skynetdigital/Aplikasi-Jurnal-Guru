"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createGuru } from "@/app/actions/guru";
import Link from "next/link";
import { ArrowLeft, Save } from "lucide-react";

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
    <div className="space-y-6 animate-in fade-in duration-500 max-w-2xl mx-auto">
      <div className="flex items-center gap-4">
        <Link 
          href="/dashboard/guru"
          className="p-2 hover:bg-gray-100 rounded-xl transition-colors text-gray-500"
        >
          <ArrowLeft size={20} />
        </Link>
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Tambah Data Guru</h1>
          <p className="text-gray-500 text-sm mt-1">Masukkan informasi guru baru ke dalam sistem.</p>
        </div>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 sm:p-8">
        {error && (
          <div className="bg-red-50 text-red-600 p-4 rounded-xl text-sm mb-6 border border-red-100">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Nama Lengkap Guru</label>
            <input 
              type="text" 
              name="nama"
              required
              placeholder="Contoh: Budi Santoso, S.Pd"
              className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">NIP / NIY</label>
            <input 
              type="text" 
              name="nip"
              required
              placeholder="Masukkan NIP atau Nomor Induk Yayasan"
              className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Password Awal (Opsional)</label>
            <input 
              type="text" 
              name="password"
              placeholder="Biarkan kosong untuk default: 123456"
              className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all"
            />
            <p className="text-xs text-gray-500 mt-1">Guru wajib mengganti password ini saat login pertama kali.</p>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Role Akses Pengguna</label>
            <select
              name="role"
              defaultValue="GURU_MAPEL"
              className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all text-sm font-medium text-gray-800"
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

          <div className="pt-4 flex gap-3">
            <Link 
              href="/dashboard/guru"
              className="flex-1 px-4 py-2.5 text-center bg-white border border-gray-200 text-gray-700 rounded-xl hover:bg-gray-50 transition-colors shadow-sm text-sm font-medium"
            >
              Batal
            </Link>
            <button 
              type="submit" 
              disabled={loading}
              className="flex-[2] flex items-center justify-center gap-2 px-4 py-2.5 bg-blue-600 text-white rounded-xl hover:bg-blue-700 transition-colors shadow-sm shadow-blue-200 text-sm font-medium disabled:opacity-70 disabled:cursor-not-allowed"
            >
              <Save size={18} />
              {loading ? "Menyimpan..." : "Simpan Data Guru"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

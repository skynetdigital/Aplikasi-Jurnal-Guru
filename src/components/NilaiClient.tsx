"use client";

import { useState } from "react";
import { Save, Loader2, CheckCircle2, Award, FileEdit } from "lucide-react";
import { saveNilaiBulk } from "@/app/actions/nilai";

import { NilaiExcelActions } from "@/components/NilaiExcelActions";
import { toast } from "sonner";

interface NilaiClientProps {
  kelases: any[];
  mapels: any[];
  siswas: any[];
  nilais: any[];
  canWriteNilai?: boolean;
}

export function NilaiClient({ kelases, mapels, siswas, nilais, canWriteNilai = false }: NilaiClientProps) {
  const [selectedKelas, setSelectedKelas] = useState(kelases[0]?.id || "");
  const [selectedMapel, setSelectedMapel] = useState(mapels[0]?.id || "");
  const [tipe, setTipe] = useState<"HARIAN" | "UTS" | "UAS" | "CUSTOM">("HARIAN");
  const [namaPenilaian, setNamaPenilaian] = useState("Tugas 1");

  const [scores, setScores] = useState<{ [siswaId: string]: number }>({});
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  // Filter siswa berdasarkan kelas yang dipilih
  const filteredSiswas = siswas.filter((s) => s.kelasId === selectedKelas);
  const currentKelasObj = kelases.find((k) => k.id === selectedKelas);
  const currentMapelObj = mapels.find((m) => m.id === selectedMapel);

  const handleScoreChange = (siswaId: string, val: string) => {
    const num = parseFloat(val) || 0;
    setScores((prev) => ({ ...prev, [siswaId]: num }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!selectedKelas || !selectedMapel) {
      toast.warning("Pilih kelas dan mapel terlebih dahulu!");
      return;
    }

    if (filteredSiswas.length === 0) {
      toast.warning("Tidak ada siswa pada kelas yang dipilih!");
      return;
    }

    setLoading(true);
    setMessage(null);

    const detail = filteredSiswas.map((s) => ({
      siswaId: s.id,
      score: scores[s.id] || 0,
    }));

    const res = await saveNilaiBulk({
      mapelId: selectedMapel,
      tipe,
      namaPenilaian,
      detail,
    });

    setLoading(false);

    if (res.error) {
      toast.error(res.error);
    } else {
      setMessage("Input nilai berhasil disimpan!");
      setTimeout(() => setMessage(null), 3000);
    }
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Input Nilai Siswa</h1>
          <p className="text-gray-500 text-sm mt-1">Input nilai Harian, UTS, UAS, dan Custom Penilaian per Kelas & Mapel.</p>
        </div>
        <NilaiExcelActions
          currentKelasName={currentKelasObj?.nama}
          currentMapelName={currentMapelObj?.nama}
          studentsInKelas={filteredSiswas}
        />
      </div>

      {message && (
        <div className="p-4 bg-emerald-50 border border-emerald-200 text-emerald-700 rounded-xl flex items-center gap-3 animate-in slide-in-from-top">
          <CheckCircle2 size={20} />
          <span className="text-sm font-medium">{message}</span>
        </div>
      )}

      {/* Form Opsi Input Nilai */}
      <form onSubmit={handleSubmit} className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm space-y-6">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div>
            <label className="block text-xs font-semibold text-gray-700 mb-1">Pilih Kelas</label>
            <select
              value={selectedKelas}
              onChange={(e) => setSelectedKelas(e.target.value)}
              className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-xl text-sm font-medium text-gray-800 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
            >
              <option value="">-- Pilih Kelas --</option>
              {kelases.map((k) => (
                <option key={k.id} value={k.id}>
                  {k.nama}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-gray-700 mb-1">Pilih Mapel</label>
            <select
              value={selectedMapel}
              onChange={(e) => setSelectedMapel(e.target.value)}
              className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-xl text-sm font-medium text-gray-800 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
            >
              <option value="">-- Pilih Mapel --</option>
              {mapels.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.nama}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-gray-700 mb-1">Kategori Nilai</label>
            <select
              value={tipe}
              onChange={(e: any) => setTipe(e.target.value)}
              className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-xl text-sm font-medium text-gray-800 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
            >
              <option value="HARIAN">Nilai Harian (UH / Tugas)</option>
              <option value="UTS">Nilai Tengah Semester (UTS)</option>
              <option value="UAS">Nilai Akhir Semester (UAS)</option>
              <option value="CUSTOM">Custom Guru (Praktikum/Proyek)</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-gray-700 mb-1">Nama Penilaian</label>
            <input
              type="text"
              required
              value={namaPenilaian}
              onChange={(e) => setNamaPenilaian(e.target.value)}
              placeholder="Misal: UH 1, UTS Genap, Praktikum 2..."
              className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20"
            />
          </div>
        </div>

        {/* Tabel Input Matriks Nilai Siswa */}
        <div className="pt-4 border-t border-slate-100 dark:border-slate-800 space-y-4">
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
            <h3 className="font-bold text-slate-900 dark:text-white text-sm sm:text-base flex items-center gap-2">
              <Award size={18} className="text-blue-600 dark:text-blue-400" />
              Matriks Skor Siswa ({filteredSiswas.length} Siswa)
            </h3>

            {canWriteNilai && (
              <button
                type="submit"
                disabled={loading || filteredSiswas.length === 0}
                className="w-full sm:w-auto px-6 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-full transition-all shadow-md shadow-blue-500/20 text-xs sm:text-sm font-bold flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed active:scale-95 select-none"
              >
                {loading ? <Loader2 size={16} className="animate-spin" /> : <Save size={16} />}
                Simpan Semua Nilai
              </button>
            )}
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm text-gray-600">
              <thead className="bg-gray-50 text-gray-700 text-xs uppercase font-semibold">
                <tr>
                  <th className="px-4 py-3">No</th>
                  <th className="px-4 py-3">NISN</th>
                  <th className="px-4 py-3">Nama Siswa</th>
                  <th className="px-4 py-3 text-center">Skor Nilai (0 - 100)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {filteredSiswas.length === 0 ? (
                  <tr>
                    <td colSpan={4} className="px-6 py-8 text-center text-gray-400">
                      Pilih kelas untuk menginput skor nilai siswa
                    </td>
                  </tr>
                ) : (
                  filteredSiswas.map((siswa, idx) => (
                    <tr key={siswa.id} className="hover:bg-gray-50/50 transition-colors">
                      <td className="px-4 py-3 font-medium text-gray-900">{idx + 1}</td>
                      <td className="px-4 py-3">{siswa.nisn}</td>
                      <td className="px-4 py-3 font-medium text-gray-900">{siswa.nama}</td>
                      <td className="px-4 py-3 text-center">
                        <input
                          type="number"
                          min={0}
                          max={100}
                          step="0.1"
                          placeholder="0"
                          value={scores[siswa.id] !== undefined ? scores[siswa.id] : ""}
                          onChange={(e) => handleScoreChange(siswa.id, e.target.value)}
                          className="w-28 text-center px-3 py-1.5 bg-gray-50 border border-gray-200 rounded-xl font-bold text-blue-700 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                        />
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </form>
    </div>
  );
}

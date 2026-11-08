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
    <div className="space-y-6 animate-in fade-in duration-500 w-full min-w-0 max-w-full overflow-hidden pb-12">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white">Input Nilai Siswa</h1>
          <p className="text-slate-500 dark:text-slate-400 text-xs sm:text-sm mt-0.5">Input nilai Harian, UTS, UAS, dan Custom Penilaian per Kelas & Mapel.</p>
        </div>
        <div className="w-full sm:w-auto">
          <NilaiExcelActions
            currentKelasName={currentKelasObj?.nama}
            currentMapelName={currentMapelObj?.nama}
            studentsInKelas={filteredSiswas}
          />
        </div>
      </div>

      {message && (
        <div className="p-4 bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-900/50 text-emerald-700 dark:text-emerald-300 rounded-2xl flex items-center gap-3 animate-in slide-in-from-top">
          <CheckCircle2 size={20} className="shrink-0" />
          <span className="text-sm font-medium">{message}</span>
        </div>
      )}

      {/* Form Opsi Input Nilai */}
      <form onSubmit={handleSubmit} className="bg-white dark:bg-slate-900 p-4 sm:p-6 rounded-[24px] border border-slate-200/80 dark:border-slate-800 shadow-sm space-y-5 w-full min-w-0 max-w-full overflow-hidden">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">Pilih Kelas</label>
            <select
              value={selectedKelas}
              onChange={(e) => setSelectedKelas(e.target.value)}
              className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 rounded-2xl text-xs sm:text-sm font-medium text-slate-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500/20"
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
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">Pilih Mapel</label>
            <select
              value={selectedMapel}
              onChange={(e) => setSelectedMapel(e.target.value)}
              className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 rounded-2xl text-xs sm:text-sm font-medium text-slate-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500/20"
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
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">Kategori Nilai</label>
            <select
              value={tipe}
              onChange={(e: any) => setTipe(e.target.value)}
              className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 rounded-2xl text-xs sm:text-sm font-medium text-slate-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500/20"
            >
              <option value="HARIAN">Nilai Harian (UH / Tugas)</option>
              <option value="UTS">Nilai Tengah Semester (UTS)</option>
              <option value="UAS">Nilai Akhir Semester (UAS)</option>
              <option value="CUSTOM">Custom Guru (Praktikum/Proyek)</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">Nama Penilaian</label>
            <input
              type="text"
              required
              value={namaPenilaian}
              onChange={(e) => setNamaPenilaian(e.target.value)}
              placeholder="Misal: UH 1, UTS Genap..."
              className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 rounded-2xl text-xs sm:text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500/20"
            />
          </div>
        </div>

        {/* Input Matriks Nilai Siswa */}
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
                className="w-full sm:w-auto px-6 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-full transition-all shadow-md shadow-blue-500/20 text-xs sm:text-sm font-bold flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed active:scale-95 touch-target select-none"
              >
                {loading ? <Loader2 size={16} className="animate-spin" /> : <Save size={16} />}
                Simpan Semua Nilai
              </button>
            )}
          </div>

          {/* Mobile Card View (sm:hidden) */}
          <div className="sm:hidden space-y-3">
            {filteredSiswas.length === 0 ? (
              <div className="p-8 text-center text-slate-400 text-xs">
                Pilih kelas untuk menginput skor nilai siswa
              </div>
            ) : (
              filteredSiswas.map((siswa, idx) => (
                <div
                  key={siswa.id}
                  className="p-3.5 bg-slate-50/80 dark:bg-slate-800/40 rounded-2xl border border-slate-200/70 dark:border-slate-800 flex items-center justify-between gap-3"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span className="w-6 h-6 rounded-full bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-300 text-xs font-bold flex items-center justify-center shrink-0">
                      {idx + 1}
                    </span>
                    <div className="truncate">
                      <div className="font-bold text-sm text-slate-900 dark:text-white truncate">
                        {siswa.nama}
                      </div>
                      <div className="text-[11px] text-slate-500 dark:text-slate-400">
                        NISN: {siswa.nisn || "-"}
                      </div>
                    </div>
                  </div>

                  <div className="shrink-0">
                    <input
                      type="number"
                      min={0}
                      max={100}
                      step="0.1"
                      placeholder="0"
                      value={scores[siswa.id] !== undefined ? scores[siswa.id] : ""}
                      onChange={(e) => handleScoreChange(siswa.id, e.target.value)}
                      className="w-20 text-center py-2 px-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl font-bold text-blue-700 dark:text-blue-300 text-base focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                    />
                  </div>
                </div>
              ))
            )}
          </div>

          {/* Desktop Table View (hidden sm:block) */}
          <div className="hidden sm:block overflow-x-auto">
            <table className="w-full text-left text-sm text-slate-600 dark:text-slate-300">
              <thead className="bg-slate-50 dark:bg-slate-800/60 text-slate-700 dark:text-slate-200 text-xs uppercase font-semibold">
                <tr>
                  <th className="px-4 py-3">No</th>
                  <th className="px-4 py-3">NISN</th>
                  <th className="px-4 py-3">Nama Siswa</th>
                  <th className="px-4 py-3 text-center">Skor Nilai (0 - 100)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {filteredSiswas.length === 0 ? (
                  <tr>
                    <td colSpan={4} className="px-6 py-8 text-center text-slate-400">
                      Pilih kelas untuk menginput skor nilai siswa
                    </td>
                  </tr>
                ) : (
                  filteredSiswas.map((siswa, idx) => (
                    <tr key={siswa.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/40 transition-colors">
                      <td className="px-4 py-3 font-medium text-slate-900 dark:text-white">{idx + 1}</td>
                      <td className="px-4 py-3">{siswa.nisn || "-"}</td>
                      <td className="px-4 py-3 font-medium text-slate-900 dark:text-white">{siswa.nama}</td>
                      <td className="px-4 py-3 text-center">
                        <input
                          type="number"
                          min={0}
                          max={100}
                          step="0.1"
                          placeholder="0"
                          value={scores[siswa.id] !== undefined ? scores[siswa.id] : ""}
                          onChange={(e) => handleScoreChange(siswa.id, e.target.value)}
                          className="w-28 text-center px-3 py-1.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl font-bold text-blue-700 dark:text-blue-300 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20"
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

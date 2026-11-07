"use client";

import { useState } from "react";
import { Plus, BookOpen, Clock, Calendar, FileText, Loader2, CheckCircle2, UserX } from "lucide-react";
import { createJurnal } from "@/app/actions/jurnal";
import Link from "next/link";
import { toast } from "sonner";
import { getTodayDateString } from "@/lib/date-utils";

interface JurnalClientProps {
  jurnals: any[];
  kelases: any[];
  gurus: any[];
  mapels: any[];
  absensiHariIni: any[];
  canWriteJurnal?: boolean;
}

export function JurnalClient({ jurnals, kelases, gurus, mapels, absensiHariIni, canWriteJurnal = false }: JurnalClientProps) {
  const [isAdding, setIsAdding] = useState(false);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const todayStr = getTodayDateString();

  const [form, setForm] = useState({
    tanggal: todayStr,
    kelasId: kelases[0]?.id || "",
    mapelId: mapels[0]?.id || "",
    guruId: gurus[0]?.id || "",
    statusPembelajaran: "Tatap Muka",
    jamMulai: "1",
    jamSelesai: "2",
    materi: "",
    catatan: "",
  });

  // Otomatis Ambil Siswa Tidak Hadir dari data Absensi berdasarkan kelas yang dipilih
  const siswaTidakHadirList = absensiHariIni.filter(
    (a) => a.siswa.kelasId === form.kelasId && a.status !== "HADIR"
  );

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setMessage(null);

    const res = await createJurnal(form);
    setLoading(false);

    if (res.error) {
      toast.error(res.error);
    } else {
      setMessage("Jurnal guru berhasil ditambahkan!");
      setIsAdding(false);
      setTimeout(() => setMessage(null), 3000);
    }
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Jurnal Guru</h1>
          <p className="text-gray-500 text-sm mt-1">Catatan kegiatan pembelajaran harian dan materi yang disampaikan.</p>
          <p className="text-gray-500 text-sm mt-1">Isi dan pantau jurnal pembelajaran harian.</p>
        </div>
        <div className="flex items-center gap-3">
          <Link
            href="/dashboard/jurnal/rekap"
            className="px-4 py-2 bg-white border border-gray-200 text-gray-700 rounded-xl hover:bg-gray-50 transition-colors shadow-sm text-sm font-medium flex items-center gap-2"
          >
            <FileText size={16} />
            Rekap Jurnal
          </Link>
          {canWriteJurnal && (
            <button
              onClick={() => setIsAdding(true)}
              className="w-full sm:w-auto px-4 py-2 bg-blue-600 text-white rounded-xl hover:bg-blue-700 transition-colors shadow-sm shadow-blue-200 text-sm font-medium flex items-center justify-center gap-2"
            >
              <Plus size={16} />
              Tambah Jurnal
            </button>
          )}
        </div>
      </div>

      {message && (
        <div className="p-4 bg-emerald-50 border border-emerald-200 text-emerald-700 rounded-xl flex items-center gap-3 animate-in slide-in-from-top">
          <CheckCircle2 size={20} />
          <span className="text-sm font-medium">{message}</span>
        </div>
      )}

      {/* List Jurnal */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {jurnals.length === 0 ? (
          <div className="col-span-full bg-white rounded-2xl p-12 text-center border border-gray-100 shadow-sm text-gray-400">
            Belum ada jurnal kegiatan pembelajaran yang diinput hari ini.
          </div>
        ) : (
          jurnals.map((j) => (
            <div key={j.id} className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 space-y-4">
              <div className="flex items-center justify-between">
                <span className="px-2.5 py-1 bg-blue-50 text-blue-700 font-semibold text-xs rounded-lg">
                  {j.kelas.nama}
                </span>
                <span className="text-xs text-gray-400 font-medium flex items-center gap-1">
                  <Calendar size={13} />
                  {new Date(j.tanggal).toLocaleDateString("id-ID")}
                </span>
              </div>

              <div>
                <h3 className="font-bold text-gray-900 text-base">{j.mapel.nama}</h3>
                <p className="text-xs text-gray-500 font-medium">Guru: {j.guru.nama}</p>
              </div>

              <div className="p-3 bg-gray-50 rounded-xl text-xs space-y-1.5 border border-gray-100">
                <div className="flex items-center justify-between text-gray-600">
                  <span>Jam Ke-</span>
                  <span className="font-semibold">{j.jamMulai} s/d {j.jamSelesai}</span>
                </div>
                <div className="flex items-center justify-between text-gray-600">
                  <span>Status Pembelajaran</span>
                  <span className="font-semibold text-blue-600">{j.statusPembelajaran}</span>
                </div>
              </div>

              <div>
                <h4 className="text-xs font-semibold text-gray-700 uppercase tracking-wider mb-1">Materi:</h4>
                <p className="text-sm text-gray-800 line-clamp-2">{j.materi}</p>
              </div>

              {j.catatan && (
                <div className="pt-2 border-t border-gray-100 text-xs text-gray-500 italic">
                  Catatan: {j.catatan}
                </div>
              )}
            </div>
          ))
        )}
      </div>

      {/* Modal Tambah Jurnal Guru (Mobile-First M3 Bottom Sheet / Dialog) */}
      {isAdding && (
        <div className="fixed inset-0 bg-slate-950/50 backdrop-blur-sm z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 animate-in fade-in overflow-y-auto">
          <div 
            className="bg-white dark:bg-slate-900 rounded-t-[28px] sm:rounded-3xl p-5 sm:p-6 max-w-lg w-full shadow-2xl space-y-5 sm:my-8 border-t sm:border border-slate-200/80 dark:border-slate-800 animate-in slide-in-from-bottom sm:zoom-in-95 duration-200"
            style={{ paddingBottom: "env(safe-area-inset-bottom, 0px)" }}
          >
            {/* Mobile Drag Indicator */}
            <div className="w-full flex justify-center pt-1 pb-1 sm:hidden">
              <div className="w-10 h-1 bg-slate-300 dark:bg-slate-700 rounded-full" />
            </div>

            <div className="flex items-center justify-between">
              <h3 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white">Tambah Jurnal Mengajar Guru</h3>
              <button
                type="button"
                onClick={() => setIsAdding(false)}
                className="p-1.5 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleCreate} className="space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">Hari / Tanggal</label>
                  <input
                    type="date"
                    required
                    value={form.tanggal}
                    onChange={(e) => setForm({ ...form, tanggal: e.target.value })}
                    className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-xl text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">Kelas</label>
                  <select
                    value={form.kelasId}
                    onChange={(e) => setForm({ ...form, kelasId: e.target.value })}
                    className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-xl text-sm text-gray-700"
                  >
                    {kelases.map((k) => (
                      <option key={k.id} value={k.id}>
                        {k.nama}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">Mata Pelajaran</label>
                  <select
                    value={form.mapelId}
                    onChange={(e) => setForm({ ...form, mapelId: e.target.value })}
                    className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-xl text-sm text-gray-700"
                  >
                    {mapels.map((m) => (
                      <option key={m.id} value={m.id}>
                        {m.nama}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">Guru Pengampu</label>
                  <select
                    className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                    value={form.guruId}
                    onChange={(e) => setForm({ ...form, guruId: e.target.value })}
                  >
                    {gurus.map((g: any) => (
                      <option key={g.id} value={g.id}>
                        {g.nama}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">Status Pembelajaran</label>
                  <select
                    value={form.statusPembelajaran}
                    onChange={(e) => setForm({ ...form, statusPembelajaran: e.target.value })}
                    className="w-full px-2.5 py-2 bg-gray-50 border border-gray-200 rounded-xl text-xs text-gray-700"
                  >
                    <option value="Tatap Muka">Tatap Muka</option>
                    <option value="Daring">Daring</option>
                    <option value="Tugas">Tugas Terstruktur</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">Jam ke-</label>
                  <input
                    type="number"
                    min={1}
                    max={12}
                    value={form.jamMulai}
                    onChange={(e) => setForm({ ...form, jamMulai: e.target.value })}
                    className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-xl text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">Sampai Jam ke-</label>
                  <input
                    type="number"
                    min={1}
                    max={12}
                    value={form.jamSelesai}
                    onChange={(e) => setForm({ ...form, jamSelesai: e.target.value })}
                    className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-xl text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">Materi / Pokok Bahasan</label>
                <textarea
                  rows={2}
                  required
                  value={form.materi}
                  onChange={(e) => setForm({ ...form, materi: e.target.value })}
                  placeholder="Misal: Bab 3 - Persamaan Kuadrat..."
                  className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-xl text-sm resize-none"
                />
              </div>

              {/* FITUR OTOMATIS: Siswa Tidak Hadir dari Absensi */}
              <div className="p-3 bg-amber-50/80 border border-amber-200 rounded-xl space-y-2">
                <div className="flex items-center gap-2 text-amber-800 font-semibold text-xs">
                  <UserX size={16} />
                  <span>Siswa Tidak Hadir (Otomatis Terdeteksi dari Absensi):</span>
                </div>
                {siswaTidakHadirList.length === 0 ? (
                  <p className="text-xs text-amber-700 italic">Semua siswa pada kelas ini dicatat Hadir pada modul Absensi hari ini.</p>
                ) : (
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {siswaTidakHadirList.map((s) => (
                      <span key={s.id} className="px-2 py-0.5 bg-amber-200/60 text-amber-900 text-xs rounded-md font-medium">
                        {s.siswa.nama} ({s.status})
                      </span>
                    ))}
                  </div>
                )}
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">Catatan Tambahan (Opsional)</label>
                <input
                  type="text"
                  value={form.catatan}
                  onChange={(e) => setForm({ ...form, catatan: e.target.value })}
                  placeholder="Catatan perilaku / tindak lanjut..."
                  className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-xl text-sm"
                />
              </div>

              <div className="pt-3 flex items-center justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() => setIsAdding(false)}
                  className="px-5 py-2.5 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 rounded-full text-xs sm:text-sm font-semibold transition-all active:scale-95"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={loading}
                  className="px-6 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-full text-xs sm:text-sm font-bold shadow-md shadow-blue-500/25 transition-all flex items-center gap-2 disabled:opacity-50 active:scale-95"
                >
                  {loading && <Loader2 size={16} className="animate-spin" />}
                  Simpan Jurnal
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

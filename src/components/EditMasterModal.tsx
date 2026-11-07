"use client";

import { useState, useEffect } from "react";
import { X, Loader2, Save } from "lucide-react";
import { updateMapel, updateJurusan, updateKelas, updateTahunAjaran, updateJamPelajaran } from "@/app/actions/pengaturan";
import { toast } from "sonner";

interface EditMasterModalProps {
  type: "jurusan" | "kelas" | "mapel" | "ta" | "jam" | null;
  item: any | null;
  jurusans: any[];
  onClose: () => void;
}

export function EditMasterModal({ type, item, jurusans, onClose }: EditMasterModalProps) {
  const [loading, setLoading] = useState(false);

  // Form States
  const [nama, setNama] = useState("");
  const [kode, setKode] = useState("");
  const [tingkat, setTingkat] = useState(10);
  const [jurusanId, setJurusanId] = useState("");
  const [semester, setSemester] = useState(1);
  const [isActive, setIsActive] = useState(false);
  const [hari, setHari] = useState("Semua Hari");
  const [jamKe, setJamKe] = useState(1);
  const [jamMulai, setJamMulai] = useState("07:00");
  const [jamSelesai, setJamSelesai] = useState("07:45");
  const [keterangan, setKeterangan] = useState("KBM");

  useEffect(() => {
    if (item) {
      setNama(item.nama || "");
      setKode(item.kode || "");
      setTingkat(item.tingkat || 10);
      setJurusanId(item.jurusanId || (jurusans[0]?.id || ""));
      setSemester(item.semester || 1);
      setIsActive(item.isActive ?? false);
      setHari(item.hari || "Semua Hari");
      setJamKe(item.jamKe || 1);
      setJamMulai(item.jamMulai || "07:00");
      setJamSelesai(item.jamSelesai || "07:45");
      setKeterangan(item.keterangan || "KBM");
    }
  }, [item, jurusans]);

  if (!type || !item) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    let res;
    if (type === "jurusan") {
      res = await updateJurusan(item.id, nama, kode);
    } else if (type === "mapel") {
      res = await updateMapel(item.id, nama, kode);
    } else if (type === "kelas") {
      res = await updateKelas(item.id, nama, tingkat, jurusanId);
    } else if (type === "ta") {
      res = await updateTahunAjaran(item.id, nama, semester, isActive);
    } else if (type === "jam") {
      res = await updateJamPelajaran(item.id, hari, jamKe, jamMulai, jamSelesai, keterangan);
    }

    setLoading(false);
    if (res?.error) {
      toast.error(res.error);
    } else {
      toast.success(`Berhasil memperbarui ${type === "ta" ? "Tahun Ajaran" : type === "jam" ? "Jam Pelajaran" : type}!`);
      onClose();
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-slate-950/50 backdrop-blur-sm animate-in fade-in duration-200">
      <div 
        className="bg-white dark:bg-slate-900 w-full max-w-md rounded-t-[28px] sm:rounded-3xl shadow-2xl border-t sm:border border-slate-200/80 dark:border-slate-800 overflow-hidden animate-in slide-in-from-bottom-full sm:slide-in-from-bottom-0 sm:zoom-in-95 duration-200"
        style={{ paddingBottom: "env(safe-area-inset-bottom, 0px)" }}
      >
        {/* Mobile Drag Indicator */}
        <div className="w-full flex justify-center pt-3 pb-1 sm:hidden">
          <div className="w-10 h-1 bg-slate-300 dark:bg-slate-700 rounded-full" />
        </div>

        {/* Header Modal */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/50">
          <h3 className="font-bold text-slate-900 dark:text-white text-base capitalize">
            Edit Master {type === "ta" ? "Tahun Ajaran" : type}
          </h3>
          <button
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 rounded-full hover:bg-slate-200/60 dark:hover:bg-slate-800 transition-colors"
          >
            <X size={18} />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {type !== "ta" && type !== "jam" && (
            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1">
                Nama {type === "kelas" ? "Kelas" : type === "jurusan" ? "Jurusan" : "Mata Pelajaran"}
              </label>
              <input
                type="text"
                required
                value={nama}
                onChange={(e) => setNama(e.target.value)}
                className="w-full px-3.5 py-2 bg-gray-50 border border-gray-200 rounded-xl text-sm font-medium text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                placeholder="Masukkan nama..."
              />
            </div>
          )}

          {type === "jam" && (
            <>
              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">Berlaku Untuk Hari</label>
                <select
                  value={hari}
                  onChange={(e) => setHari(e.target.value)}
                  className="w-full px-3.5 py-2 bg-gray-50 border border-gray-200 rounded-xl text-sm font-medium text-gray-900"
                >
                  <option value="Semua Hari">Semua Hari (Default)</option>
                  <option value="Senin">Senin</option>
                  <option value="Selasa">Selasa</option>
                  <option value="Rabu">Rabu</option>
                  <option value="Kamis">Kamis</option>
                  <option value="Jumat">Jumat</option>
                  <option value="Sabtu">Sabtu</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">Jam Ke-</label>
                <input
                  type="number"
                  min={1}
                  max={12}
                  required
                  value={jamKe}
                  onChange={(e) => setJamKe(parseInt(e.target.value) || 1)}
                  className="w-full px-3.5 py-2 bg-gray-50 border border-gray-200 rounded-xl text-sm font-medium text-gray-900"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">Jam Mulai</label>
                  <input
                    type="time"
                    required
                    value={jamMulai}
                    onChange={(e) => setJamMulai(e.target.value)}
                    className="w-full px-3.5 py-2 bg-gray-50 border border-gray-200 rounded-xl text-sm font-medium text-gray-900"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">Jam Selesai</label>
                  <input
                    type="time"
                    required
                    value={jamSelesai}
                    onChange={(e) => setJamSelesai(e.target.value)}
                    className="w-full px-3.5 py-2 bg-gray-50 border border-gray-200 rounded-xl text-sm font-medium text-gray-900"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">Keterangan / Aktivitas</label>
                <input
                  type="text"
                  value={keterangan}
                  onChange={(e) => setKeterangan(e.target.value)}
                  className="w-full px-3.5 py-2 bg-gray-50 border border-gray-200 rounded-xl text-sm font-medium text-gray-900"
                  placeholder="Misal: KBM, Istirahat, Upacara"
                />
              </div>
            </>
          )}

          {(type === "jurusan" || type === "mapel") && (
            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1">
                Kode {type === "jurusan" ? "Jurusan" : "Mapel"}
              </label>
              <input
                type="text"
                required
                value={kode}
                onChange={(e) => setKode(e.target.value)}
                className="w-full px-3.5 py-2 bg-gray-50 border border-gray-200 rounded-xl text-sm font-medium text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                placeholder="Misal: IPA / MTK"
              />
            </div>
          )}

          {type === "kelas" && (
            <>
              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">Tingkat Kelas</label>
                <select
                  value={tingkat}
                  onChange={(e) => setTingkat(parseInt(e.target.value))}
                  className="w-full px-3.5 py-2 bg-gray-50 border border-gray-200 rounded-xl text-sm font-medium text-gray-900"
                >
                  <option value={10}>Tingkat 10 (X)</option>
                  <option value={11}>Tingkat 11 (XI)</option>
                  <option value={12}>Tingkat 12 (XII)</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">Pilih Jurusan</label>
                <select
                  value={jurusanId}
                  onChange={(e) => setJurusanId(e.target.value)}
                  className="w-full px-3.5 py-2 bg-gray-50 border border-gray-200 rounded-xl text-sm font-medium text-gray-900"
                >
                  {jurusans.map((j) => (
                    <option key={j.id} value={j.id}>
                      {j.nama} ({j.kode})
                    </option>
                  ))}
                </select>
              </div>
            </>
          )}

          {type === "ta" && (
            <>
              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">Nama Tahun Ajaran</label>
                <input
                  type="text"
                  required
                  value={nama}
                  onChange={(e) => setNama(e.target.value)}
                  className="w-full px-3.5 py-2 bg-gray-50 border border-gray-200 rounded-xl text-sm font-medium text-gray-900"
                  placeholder="Misal: 2026/2027"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">Semester</label>
                <select
                  value={semester}
                  onChange={(e) => setSemester(parseInt(e.target.value))}
                  className="w-full px-3.5 py-2 bg-gray-50 border border-gray-200 rounded-xl text-sm font-medium text-gray-900"
                >
                  <option value={1}>Semester 1 (Ganjil)</option>
                  <option value={2}>Semester 2 (Genap)</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">Status Aktif</label>
                <select
                  value={isActive ? "true" : "false"}
                  onChange={(e) => setIsActive(e.target.value === "true")}
                  className="w-full px-3.5 py-2 bg-gray-50 border border-gray-200 rounded-xl text-sm font-medium text-gray-900"
                >
                  <option value="true">Aktif</option>
                  <option value="false">Non-Aktif</option>
                </select>
              </div>
            </>
          )}

          {/* Footer Actions */}
          <div className="pt-4 border-t border-gray-100 flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-xs font-medium text-gray-600 hover:text-gray-800 bg-gray-100 rounded-xl transition-colors"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={loading}
              className="px-4 py-2 text-xs font-medium text-white bg-blue-600 hover:bg-blue-700 rounded-xl transition-colors flex items-center gap-1.5 shadow-sm disabled:opacity-50"
            >
              {loading ? <Loader2 size={14} className="animate-spin" /> : <Save size={14} />}
              Simpan Perubahan
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

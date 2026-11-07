"use client";

import { useState, useEffect } from "react";
import { Clock, RotateCcw, Save, Loader2, CheckCircle2, FileText, Pencil, RefreshCw } from "lucide-react";
import { saveAbsensi, updateAbsensi, getAbsensisByDate } from "@/app/actions/absensi";
import Link from "next/link";
import { toast } from "sonner";
import { getTodayDateString } from "@/lib/date-utils";

interface AbsensiClientProps {
  kelases: any[];
  jurusans: any[];
  mapels: any[];
  siswas: any[];
  jamPelajarans?: any[];
  todayAbsensis?: any[];
  canWriteAbsensi?: boolean;
}

export function AbsensiClient({ kelases, jurusans, mapels, siswas, jamPelajarans = [], todayAbsensis = [], canWriteAbsensi = false }: AbsensiClientProps) {
  const [selectedKelas, setSelectedKelas] = useState(kelases[0]?.id || "");
  const [selectedJurusan, setSelectedJurusan] = useState("");
  const [selectedTanggal, setSelectedTanggal] = useState(getTodayDateString());
  const [selectedMapel, setSelectedMapel] = useState(mapels[0]?.id || "");
  const [selectedJamId, setSelectedJamId] = useState("");
  const [jamMulai, setJamMulai] = useState("07:00");
  const [jamSelesai, setJamSelesai] = useState("07:45");

  const [attendance, setAttendance] = useState<{ [siswaId: string]: { status: "HADIR" | "SAKIT" | "IZIN" | "ALPA"; keterangan: string } }>({});
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  // Data absensi pada tanggal yang sedang dipilih
  const [currentDateAbsensis, setCurrentDateAbsensis] = useState<any[]>(todayAbsensis);

  useEffect(() => {
    let isMounted = true;
    getAbsensisByDate(selectedTanggal).then((res) => {
      if (isMounted && res.success && res.absensis) {
        setCurrentDateAbsensis(res.absensis);
      }
    });
    return () => {
      isMounted = false;
    };
  }, [selectedTanggal]);

  // Cari nama hari terpilih dalam Bahasa Indonesia
  const HARI_NAMES = ["Minggu", "Senin", "Selasa", "Rabu", "Kamis", "Jumat", "Sabtu"];
  const selectedDayIndex = new Date(selectedTanggal).getDay();
  const todayHari = HARI_NAMES[selectedDayIndex];

  // Filter Jam Pelajaran yang relevan dengan hari terpilih
  const availableJamPelajarans = jamPelajarans.filter(
    (j) => j.hari === "Semua Hari" || j.hari === todayHari
  );

  // Waktu lokal perangkat saat ini (HH:mm)
  const [nowTime, setNowTime] = useState("");

  useEffect(() => {
    const now = new Date();
    const hh = String(now.getHours()).padStart(2, "0");
    const mm = String(now.getMinutes()).padStart(2, "0");
    const timeStr = `${hh}:${mm}`;
    setNowTime(timeStr);

    // Auto-select Jam Pelajaran yang sedang berlangsung jika ada
    if (availableJamPelajarans.length > 0) {
      const activeJam = availableJamPelajarans.find(
        (j) => timeStr >= j.jamMulai && timeStr <= j.jamSelesai
      );
      if (activeJam) {
        setSelectedJamId(activeJam.id);
        setJamMulai(activeJam.jamMulai);
        setJamSelesai(activeJam.jamSelesai);
      }
    }
  }, [jamPelajarans.length, selectedTanggal]);

  // Helper untuk cek apakah jam tersebut sudah di-absensi pada tanggal terpilih di kelas terpilih
  const isJamOccupied = (jMulai: string, jSelesai: string) => {
    if (!selectedKelas) return false;
    return currentDateAbsensis.some(
      (a) =>
        a.kelasId === selectedKelas &&
        ((a.jamMulai < jSelesai && a.jamSelesai > jMulai) ||
          (a.jamMulai === jMulai && a.jamSelesai === jSelesai))
    );
  };

  const [editingAbsensiId, setEditingAbsensiId] = useState<string | null>(null);
  const [isEditMode, setIsEditMode] = useState(false);

  // Helper untuk mencari data absensi yang sudah terisi di slot ini
  const occupiedAbsensi = currentDateAbsensis.find(
    (a) =>
      a.kelasId === selectedKelas &&
      ((a.jamMulai < jamSelesai && a.jamSelesai > jamMulai) ||
        (a.jamMulai === jamMulai && a.jamSelesai === jamSelesai))
  );

  const isCurrentJamOccupied = !!occupiedAbsensi;

  const handleStartEditSession = () => {
    if (!occupiedAbsensi) return;

    setEditingAbsensiId(occupiedAbsensi.id);
    setIsEditMode(true);

    // Load data siswa dari detail absensi yang ada
    const newAtt: { [siswaId: string]: { status: "HADIR" | "SAKIT" | "IZIN" | "ALPA"; keterangan: string } } = {};
    if (occupiedAbsensi.detail) {
      occupiedAbsensi.detail.forEach((d: any) => {
        newAtt[d.siswaId] = {
          status: d.status,
          keterangan: d.keterangan || "",
        };
      });
    }
    setAttendance(newAtt);
  };

  const handleCancelEdit = () => {
    setIsEditMode(false);
    setEditingAbsensiId(null);
    setAttendance({});
  };

  const [unlockedMap, setUnlockedMap] = useState<{ [siswaId: string]: boolean }>({});

  // Helper untuk mendapatkan status absensi siswa dari jam-jam sebelumnya pada hari ini
  const getPrevStatusInfo = (siswaId: string) => {
    if (!selectedKelas) return null;

    const prevAbsensis = todayAbsensis
      .filter((a) => a.kelasId === selectedKelas && a.jamMulai < jamMulai)
      .sort((a, b) => (b.jamMulai > a.jamMulai ? 1 : -1));

    for (const abs of prevAbsensis) {
      const match = abs.detail?.find((d: any) => d.siswaId === siswaId);
      if (match && match.status !== "HADIR") {
        return {
          status: match.status as "SAKIT" | "IZIN" | "ALPA",
          keterangan: match.keterangan || "",
          jamMulai: abs.jamMulai,
          jamSelesai: abs.jamSelesai,
          isLocked: (match.status === "SAKIT" || match.status === "ALPA") && !unlockedMap[siswaId],
        };
      }
    }
    return null;
  };

  // Filter Siswa berdasarkan Kelas & Jurusan
  const filteredSiswas = siswas.filter((s) => {
    if (selectedKelas && s.kelasId !== selectedKelas) return false;
    if (selectedJurusan && s.kelas?.jurusan?.kode !== selectedJurusan) return false;
    return true;
  });

  const handleStatusChange = (siswaId: string, status: "HADIR" | "SAKIT" | "IZIN" | "ALPA") => {
    setAttendance((prev) => ({
      ...prev,
      [siswaId]: {
        status,
        keterangan: prev[siswaId]?.keterangan || "",
      },
    }));
  };

  const handleKeteranganChange = (siswaId: string, keterangan: string) => {
    setAttendance((prev) => ({
      ...prev,
      [siswaId]: {
        status: prev[siswaId]?.status || "HADIR",
        keterangan,
      },
    }));
  };

  const handleResetFilter = () => {
    setSelectedKelas("");
    setSelectedJurusan("");
    setSelectedMapel("");
    setSelectedJamId("");
    setJamMulai("07:00");
    setJamSelesai("07:45");
    setIsEditMode(false);
    setEditingAbsensiId(null);
    setAttendance({});
  };

  const handleSubmit = async () => {
    if (!selectedKelas) {
      toast.warning("Pilih kelas terlebih dahulu!");
      return;
    }

    if (filteredSiswas.length === 0) {
      toast.warning("Tidak ada siswa pada kelas yang dipilih!");
      return;
    }

    if (isCurrentJamOccupied && !isEditMode) {
      toast(`⛔ Jam Pelajaran (${jamMulai} - ${jamSelesai}) sudah di-absensi hari ini! Klik tombol 'Edit Absensi Sesi Ini' jika ingin memperbaiki data.`);
      return;
    }

    setLoading(true);
    setMessage(null);

    const detail = filteredSiswas.map((s) => ({
      siswaId: s.id,
      status: attendance[s.id]?.status || "HADIR",
      keterangan: attendance[s.id]?.keterangan || "",
    }));

    let res;
    if (isEditMode && editingAbsensiId) {
      res = await updateAbsensi(editingAbsensiId, detail);
    } else {
      res = await saveAbsensi({
        kelasId: selectedKelas,
        jamMulai,
        jamSelesai,
        tanggal: new Date(selectedTanggal).toISOString(),
        detail,
      });
    }

    setLoading(false);

    if (res.error) {
      toast.error(res.error);
    } else {
      setMessage(isEditMode ? "Perubahan absensi berhasil diperbarui!" : "Absensi kelas berhasil disimpan!");
      setIsEditMode(false);
      setEditingAbsensiId(null);
      setTimeout(() => setMessage(null), 3000);
    }
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Input Absensi Siswa</h1>
          <p className="text-gray-500 text-sm mt-1">Pilih kelas, mapel, dan jam pelajaran untuk mencatat kehadiran.</p>
        </div>
        <Link
          href="/dashboard/absensi/rekap"
          className="px-4 py-2 bg-white border border-gray-200 text-gray-700 rounded-xl hover:bg-gray-50 transition-colors shadow-sm text-sm font-medium flex items-center gap-2"
        >
          <FileText size={16} />
          Rekap Absensi
        </Link>
      </div>

      {message && (
        <div className="p-4 bg-emerald-50 border border-emerald-200 text-emerald-700 rounded-xl flex items-center gap-3 animate-in slide-in-from-top">
          <CheckCircle2 size={20} />
          <span className="text-sm font-medium">{message}</span>
        </div>
      )}

      {isCurrentJamOccupied && !isEditMode && (
        <div className="p-4 bg-amber-50 border border-amber-200 text-amber-900 rounded-2xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 animate-in slide-in-from-top">
          <div className="flex items-center gap-3">
            <Clock size={20} className="text-amber-600 shrink-0" />
            <span className="text-sm font-semibold">
              ⛔ Jam Pelajaran ({jamMulai} - {jamSelesai}) sudah di-absensi hari ini untuk kelas ini.
            </span>
          </div>
          <button
            onClick={handleStartEditSession}
            className="px-4 py-2 bg-amber-600 hover:bg-amber-700 text-white font-medium text-xs rounded-xl transition-colors flex items-center gap-1.5 shadow-sm shrink-0"
          >
            <Pencil size={14} />
            Edit Absensi Sesi Ini
          </button>
        </div>
      )}

      {isEditMode && canWriteAbsensi && (
        <div className="p-4 bg-blue-50 border border-blue-200 text-blue-900 rounded-2xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 animate-in slide-in-from-top">
          <div className="flex items-center gap-3">
            <Pencil size={20} className="text-blue-600 shrink-0" />
            <span className="text-sm font-semibold">
              ✏️ Mode Edit Absensi Aktif (Sesi Jam {jamMulai} - {jamSelesai}). Silakan sesuaikan status siswa yang ingin diperbaiki.
            </span>
          </div>
          <button
            onClick={handleCancelEdit}
            className="px-4 py-2 bg-white border border-gray-200 hover:bg-gray-50 text-gray-700 font-medium text-xs rounded-xl transition-colors flex items-center gap-1.5 shadow-sm shrink-0"
          >
            Batal Edit
          </button>
        </div>
      )}

      {/* Filter Presisi Input Absensi */}
      <div className="bg-white p-5 rounded-2xl border border-gray-100 shadow-sm space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          <div>
            <label className="block text-xs font-semibold text-gray-700 mb-1">Tanggal Presensi</label>
            <input
              type="date"
              value={selectedTanggal}
              onChange={(e) => setSelectedTanggal(e.target.value)}
              className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-xl text-sm font-medium text-gray-800 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-gray-700 mb-1">Filter Kelas</label>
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
            <label className="block text-xs font-semibold text-gray-700 mb-1">Filter Jurusan</label>
            <select
              value={selectedJurusan}
              onChange={(e) => setSelectedJurusan(e.target.value)}
              className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-xl text-sm font-medium text-gray-800 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
            >
              <option value="">-- Semua Jurusan --</option>
              {jurusans.map((j) => (
                <option key={j.id} value={j.kode}>
                  {j.nama} ({j.kode})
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
        </div>

        {/* Baris Pilihan Jam Pelajaran */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2 border-t border-gray-100">
          <div>
            <label className="block text-xs font-semibold text-gray-700 mb-1">Pilih Jam Ke- (Master Jam)</label>
            <select
              value={selectedJamId}
              onChange={(e) => {
                setSelectedJamId(e.target.value);
                const obj = jamPelajarans.find((j) => j.id === e.target.value);
                if (obj) {
                  setJamMulai(obj.jamMulai);
                  setJamSelesai(obj.jamSelesai);
                }
              }}
              className="w-full px-3 py-2 bg-blue-50/60 border border-blue-200 text-blue-900 rounded-xl text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-blue-500/20"
            >
              <option value="">-- Pilih Jam Ke- --</option>
              {availableJamPelajarans.map((j) => {
                const occupied = isJamOccupied(j.jamMulai, j.jamSelesai);
                const isCurrent = nowTime >= j.jamMulai && nowTime <= j.jamSelesai;
                const isPassedAndUnfilled = nowTime > j.jamSelesai && !occupied;

                let tag = "";
                if (occupied) {
                  tag = "⛔ (SUDAH DI-ABSENSI HARI INI)";
                } else if (isCurrent) {
                  tag = "🟢 (SEDANG BERLANGSUNG)";
                } else if (isPassedAndUnfilled) {
                  tag = "⚠️ (TERLEWAT - BELUM DIISI / LUPA)";
                } else {
                  tag = "⌛ (AKAN DATANG)";
                }

                return (
                  <option key={j.id} value={j.id} disabled={occupied}>
                    Jam Ke-{j.jamKe} ({j.jamMulai} - {j.jamSelesai}) {j.keterangan ? `[${j.keterangan}]` : ""} {tag}
                  </option>
                );
              })}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-gray-700 mb-1">Jam Mulai</label>
            <input
              type="time"
              value={jamMulai}
              onChange={(e) => setJamMulai(e.target.value)}
              className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-xl text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-gray-700 mb-1">Jam Berakhir</label>
            <input
              type="time"
              value={jamSelesai}
              onChange={(e) => setJamSelesai(e.target.value)}
              className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-xl text-sm"
            />
          </div>
        </div>

        <div className="flex justify-end pt-2">
          <button
            onClick={handleResetFilter}
            className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-rose-600 bg-rose-50 hover:bg-rose-100 rounded-lg transition-colors"
          >
            <RotateCcw size={14} />
            Reset Filter
          </button>
        </div>
      </div>

      {/* Tabel Input Absensi */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden space-y-4 p-6">
        <div className="flex items-center justify-between">
          <h3 className="font-bold text-gray-900 text-base">
            Daftar Presensi ({filteredSiswas.length} Siswa)
          </h3>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm text-gray-600">
            <thead className="bg-gray-50 text-gray-700 text-xs uppercase font-semibold">
              <tr>
                <th className="px-4 py-3">No</th>
                <th className="px-4 py-3">NISN</th>
                <th className="px-4 py-3">Nama Siswa</th>
                <th className="px-4 py-3 text-center">Status Kehadiran</th>
                <th className="px-4 py-3">Keterangan</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {filteredSiswas.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-6 py-8 text-center text-gray-400">
                    Pilih kelas untuk menampilkan daftar siswa
                  </td>
                </tr>
              ) : (
                filteredSiswas.map((siswa, idx) => {
                  const prevInfo = getPrevStatusInfo(siswa.id);
                  const isLocked = prevInfo?.isLocked ?? false;
                  const currentStatus = attendance[siswa.id]?.status || prevInfo?.status || "HADIR";

                  return (
                    <tr key={siswa.id} className="hover:bg-gray-50/50 transition-colors">
                      <td className="px-4 py-3.5 font-medium text-gray-900">{idx + 1}</td>
                      <td className="px-4 py-3.5">{siswa.nisn}</td>
                      <td className="px-4 py-3.5 font-medium text-gray-900">
                        <div>{siswa.nama}</div>
                        {prevInfo && (
                          <div className="mt-1 text-[11px] font-normal flex items-center gap-1.5">
                            {prevInfo.status === "IZIN" ? (
                              <span className="text-blue-600 bg-blue-50 px-2 py-0.5 rounded border border-blue-200">
                                ℹ️ Izin pada jam {prevInfo.jamMulai}-{prevInfo.jamSelesai} (Dapat diubah jika siswa kembali)
                              </span>
                            ) : (
                              <span className="text-rose-600 bg-rose-50 px-2 py-0.5 rounded border border-rose-200 flex items-center gap-1">
                                🔒 Terkunci: {prevInfo.status} (Jam {prevInfo.jamMulai}-{prevInfo.jamSelesai})
                                <button
                                  type="button"
                                  onClick={() => setUnlockedMap((prev) => ({ ...prev, [siswa.id]: true }))}
                                  className="underline font-semibold ml-1 text-rose-700 hover:text-rose-900"
                                >
                                  [Buka Kunci]
                                </button>
                              </span>
                            )}
                          </div>
                        )}
                      </td>
                      <td className="px-4 py-3.5">
                        <div className="flex items-center justify-center gap-3">
                          {(["HADIR", "SAKIT", "IZIN", "ALPA"] as const).map((st) => {
                            const isDisabledOption = isLocked && st !== currentStatus;
                            return (
                              <label
                                key={st}
                                className={`px-3 py-1 rounded-lg text-xs font-semibold border transition-all ${
                                  isDisabledOption
                                    ? "bg-gray-100 text-gray-400 border-gray-200 cursor-not-allowed opacity-50"
                                    : currentStatus === st
                                    ? st === "HADIR"
                                      ? "bg-emerald-600 text-white border-emerald-600 shadow-sm cursor-pointer"
                                      : st === "SAKIT"
                                      ? "bg-amber-500 text-white border-amber-500 shadow-sm cursor-pointer"
                                      : st === "IZIN"
                                      ? "bg-blue-600 text-white border-blue-600 shadow-sm cursor-pointer"
                                      : "bg-rose-600 text-white border-rose-600 shadow-sm cursor-pointer"
                                    : "bg-gray-50 text-gray-600 border-gray-200 hover:bg-gray-100 cursor-pointer"
                                }`}
                              >
                                <input
                                  type="radio"
                                  name={`status-${siswa.id}`}
                                  value={st}
                                  disabled={isDisabledOption}
                                  checked={currentStatus === st}
                                  onChange={() => handleStatusChange(siswa.id, st)}
                                  className="hidden"
                                />
                                {st}
                              </label>
                            );
                          })}
                        </div>
                      </td>
                      <td className="px-4 py-3.5">
                        <input
                          type="text"
                          placeholder={prevInfo?.keterangan ? `Keterangan sblmnya: ${prevInfo.keterangan}` : "Alasan / Catatan..."}
                          value={attendance[siswa.id]?.keterangan ?? (prevInfo?.keterangan || "")}
                          onChange={(e) => handleKeteranganChange(siswa.id, e.target.value)}
                          className="w-full px-3 py-1.5 bg-gray-50 border border-gray-200 rounded-lg text-xs focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                        />
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
        
        {canWriteAbsensi && (
          <div className="p-4 sm:p-6 border-t border-slate-100 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/60 flex justify-end rounded-b-2xl">
            <button
              onClick={handleSubmit}
              disabled={loading || filteredSiswas.length === 0 || (isCurrentJamOccupied && !isEditMode)}
              className={`w-full sm:w-auto px-6 py-3 rounded-full transition-all duration-200 shadow-md text-sm font-bold flex items-center justify-center gap-2.5 disabled:opacity-50 disabled:cursor-not-allowed active:scale-[0.98] select-none ${
                isEditMode
                  ? "bg-amber-600 hover:bg-amber-700 text-white shadow-amber-500/25"
                  : "bg-blue-600 hover:bg-blue-700 text-white shadow-blue-500/25"
              }`}
            >
              {loading ? <Loader2 size={18} className="animate-spin" /> : isEditMode ? <RefreshCw size={18} /> : <Save size={18} />}
              <span>{isEditMode ? "Perbarui Absensi Sesi Ini" : "Simpan Absensi"}</span>
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

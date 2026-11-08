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
    <div className="space-y-6 animate-in fade-in duration-500 pb-12">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white">Input Absensi Siswa</h1>
          <p className="text-slate-500 dark:text-slate-400 text-xs sm:text-sm mt-0.5">Pilih kelas, mapel, dan jam pelajaran untuk mencatat kehadiran.</p>
        </div>
        <Link
          href="/dashboard/absensi/rekap"
          className="px-4 py-2.5 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 rounded-full hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors shadow-sm text-xs sm:text-sm font-semibold flex items-center gap-2 active:scale-95 touch-target"
        >
          <FileText size={16} />
          Rekap Absensi
        </Link>
      </div>

      {message && (
        <div className="p-4 bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-900/50 text-emerald-700 dark:text-emerald-300 rounded-2xl flex items-center gap-3 animate-in slide-in-from-top">
          <CheckCircle2 size={20} className="shrink-0" />
          <span className="text-sm font-medium">{message}</span>
        </div>
      )}

      {isCurrentJamOccupied && !isEditMode && (
        <div className="p-4 sm:p-5 bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-900/50 text-amber-900 dark:text-amber-200 rounded-2xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 animate-in slide-in-from-top">
          <div className="flex items-center gap-3">
            <Clock size={20} className="text-amber-600 dark:text-amber-400 shrink-0" />
            <span className="text-xs sm:text-sm font-semibold">
              ⛔ Jam Pelajaran ({jamMulai} - {jamSelesai}) sudah di-absensi hari ini untuk kelas ini.
            </span>
          </div>
          <button
            onClick={handleStartEditSession}
            className="px-4 py-2 bg-amber-600 hover:bg-amber-700 text-white font-bold text-xs rounded-full transition-colors flex items-center gap-1.5 shadow-sm shrink-0 active:scale-95 touch-target"
          >
            <Pencil size={14} />
            Edit Absensi Sesi Ini
          </button>
        </div>
      )}

      {isEditMode && canWriteAbsensi && (
        <div className="p-4 sm:p-5 bg-blue-50 dark:bg-blue-950/40 border border-blue-200 dark:border-blue-900/50 text-blue-900 dark:text-blue-200 rounded-2xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 animate-in slide-in-from-top">
          <div className="flex items-center gap-3">
            <Pencil size={20} className="text-blue-600 dark:text-blue-400 shrink-0" />
            <span className="text-xs sm:text-sm font-semibold">
              ✏️ Mode Edit Absensi Aktif (Sesi Jam {jamMulai} - {jamSelesai}). Silakan sesuaikan status siswa yang ingin diperbaiki.
            </span>
          </div>
          <button
            onClick={handleCancelEdit}
            className="px-4 py-2 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 hover:bg-slate-50 text-slate-700 dark:text-slate-200 font-semibold text-xs rounded-full transition-colors flex items-center gap-1.5 shadow-sm shrink-0 active:scale-95 touch-target"
          >
            Batal Edit
          </button>
        </div>
      )}

      {/* Filter Presisi Input Absensi M3 Container */}
      <div className="bg-white dark:bg-slate-900 p-4 sm:p-6 rounded-[24px] border border-slate-200/80 dark:border-slate-800 shadow-sm space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">Tanggal Presensi</label>
            <input
              type="date"
              value={selectedTanggal}
              onChange={(e) => setSelectedTanggal(e.target.value)}
              className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 rounded-2xl text-xs sm:text-sm font-medium text-slate-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500/20"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">Filter Kelas</label>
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
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">Filter Jurusan</label>
            <select
              value={selectedJurusan}
              onChange={(e) => setSelectedJurusan(e.target.value)}
              className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 rounded-2xl text-xs sm:text-sm font-medium text-slate-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500/20"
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
        </div>

        {/* Baris Pilihan Jam Pelajaran */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-3 border-t border-slate-100 dark:border-slate-800">
          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">Pilih Jam Ke- (Master Jam)</label>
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
              className="w-full px-3.5 py-2.5 bg-blue-50/70 dark:bg-blue-950/30 border border-blue-200 dark:border-blue-900/60 text-blue-900 dark:text-blue-200 rounded-2xl text-xs sm:text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-blue-500/20"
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
                  tag = "⚠️ (TERLEWAT - BELUM DIISI)";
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
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">Jam Mulai</label>
            <input
              type="time"
              value={jamMulai}
              onChange={(e) => setJamMulai(e.target.value)}
              className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 rounded-2xl text-xs sm:text-sm font-medium text-slate-800 dark:text-white"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">Jam Berakhir</label>
            <input
              type="time"
              value={jamSelesai}
              onChange={(e) => setJamSelesai(e.target.value)}
              className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 rounded-2xl text-xs sm:text-sm font-medium text-slate-800 dark:text-white"
            />
          </div>
        </div>

        <div className="flex justify-end pt-2">
          <button
            onClick={handleResetFilter}
            className="flex items-center gap-1.5 px-4 py-2 text-xs font-bold text-rose-600 dark:text-rose-400 bg-rose-50 dark:bg-rose-950/30 hover:bg-rose-100 dark:hover:bg-rose-950/50 rounded-full transition-colors active:scale-95 touch-target"
          >
            <RotateCcw size={14} />
            Reset Filter
          </button>
        </div>
      </div>

      {/* Input Absensi Container */}
      <div className="bg-white dark:bg-slate-900 rounded-[28px] border border-slate-200/80 dark:border-slate-800 shadow-sm overflow-hidden space-y-4 p-4 sm:p-6">
        <div className="flex items-center justify-between pb-2 border-b border-slate-100 dark:border-slate-800">
          <h3 className="font-bold text-slate-900 dark:text-white text-sm sm:text-base">
            Daftar Presensi ({filteredSiswas.length} Siswa)
          </h3>
          <span className="text-xs text-slate-400">
            {isEditMode ? "Mode Edit" : "Mode Input Baru"}
          </span>
        </div>

        {/* Mobile View: Kartu Siswa M3 (sm:hidden) */}
        <div className="sm:hidden space-y-3">
          {filteredSiswas.length === 0 ? (
            <div className="p-8 text-center text-slate-400 text-xs">
              Pilih kelas untuk menampilkan daftar siswa
            </div>
          ) : (
            filteredSiswas.map((siswa, idx) => {
              const prevInfo = getPrevStatusInfo(siswa.id);
              const isLocked = prevInfo?.isLocked ?? false;
              const currentStatus = attendance[siswa.id]?.status || prevInfo?.status || "HADIR";

              return (
                <div
                  key={siswa.id}
                  className="bg-slate-50/70 dark:bg-slate-800/40 rounded-2xl border border-slate-200/70 dark:border-slate-800 p-3.5 space-y-2.5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="w-6 h-6 rounded-full bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-300 text-xs font-bold flex items-center justify-center shrink-0">
                        {idx + 1}
                      </span>
                      <div>
                        <div className="font-bold text-sm text-slate-900 dark:text-white leading-tight">
                          {siswa.nama}
                        </div>
                        <div className="text-[11px] text-slate-500 dark:text-slate-400">
                          NISN: {siswa.nisn || "-"}
                        </div>
                      </div>
                    </div>
                  </div>

                  {prevInfo && (
                    <div className="text-[11px] font-normal">
                      {prevInfo.status === "IZIN" ? (
                        <span className="text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-950/40 px-2.5 py-1 rounded-full border border-blue-200 dark:border-blue-900/50 inline-block">
                          ℹ️ Izin jam {prevInfo.jamMulai}-{prevInfo.jamSelesai}
                        </span>
                      ) : (
                        <span className="text-rose-600 dark:text-rose-400 bg-rose-50 dark:bg-rose-950/40 px-2.5 py-1 rounded-full border border-rose-200 dark:border-rose-900/50 inline-flex items-center gap-1">
                          🔒 Terkunci: {prevInfo.status} (Jam {prevInfo.jamMulai}-{prevInfo.jamSelesai})
                          <button
                            type="button"
                            onClick={() => setUnlockedMap((prev) => ({ ...prev, [siswa.id]: true }))}
                            className="underline font-bold ml-1 text-rose-700 dark:text-rose-300"
                          >
                            [Buka]
                          </button>
                        </span>
                      )}
                    </div>
                  )}

                  {/* 4 Segmented Status Buttons */}
                  <div className="grid grid-cols-4 gap-1.5 pt-1">
                    {(["HADIR", "SAKIT", "IZIN", "ALPA"] as const).map((st) => {
                      const isDisabledOption = isLocked && st !== currentStatus;
                      return (
                        <label
                          key={st}
                          className={`py-2 px-1 rounded-full text-xs font-bold text-center border transition-all select-none active:scale-95 touch-target flex items-center justify-center ${
                            isDisabledOption
                              ? "bg-slate-100 dark:bg-slate-800 text-slate-400 border-slate-200 dark:border-slate-700 cursor-not-allowed opacity-50"
                              : currentStatus === st
                              ? st === "HADIR"
                                ? "bg-emerald-600 text-white border-emerald-600 shadow-sm"
                                : st === "SAKIT"
                                ? "bg-amber-500 text-white border-amber-500 shadow-sm"
                                : st === "IZIN"
                                ? "bg-blue-600 text-white border-blue-600 shadow-sm"
                                : "bg-rose-600 text-white border-rose-600 shadow-sm"
                              : "bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:bg-slate-50 cursor-pointer"
                          }`}
                        >
                          <input
                            type="radio"
                            name={`status-mobile-${siswa.id}`}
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

                  <div>
                    <input
                      type="text"
                      placeholder={prevInfo?.keterangan ? `Ket: ${prevInfo.keterangan}` : "Keterangan / alasan..."}
                      value={attendance[siswa.id]?.keterangan ?? (prevInfo?.keterangan || "")}
                      onChange={(e) => handleKeteranganChange(siswa.id, e.target.value)}
                      className="w-full px-3 py-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-xs text-slate-800 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                    />
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Desktop View: Full Table (hidden sm:block) */}
        <div className="hidden sm:block overflow-x-auto">
          <table className="w-full text-left text-sm text-slate-600 dark:text-slate-300">
            <thead className="bg-slate-50 dark:bg-slate-800/60 text-slate-700 dark:text-slate-200 text-xs uppercase font-semibold">
              <tr>
                <th className="px-4 py-3">No</th>
                <th className="px-4 py-3">NISN</th>
                <th className="px-4 py-3">Nama Siswa</th>
                <th className="px-4 py-3 text-center">Status Kehadiran</th>
                <th className="px-4 py-3">Keterangan</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {filteredSiswas.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-6 py-8 text-center text-slate-400">
                    Pilih kelas untuk menampilkan daftar siswa
                  </td>
                </tr>
              ) : (
                filteredSiswas.map((siswa, idx) => {
                  const prevInfo = getPrevStatusInfo(siswa.id);
                  const isLocked = prevInfo?.isLocked ?? false;
                  const currentStatus = attendance[siswa.id]?.status || prevInfo?.status || "HADIR";

                  return (
                    <tr key={siswa.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/40 transition-colors">
                      <td className="px-4 py-3.5 font-medium text-slate-900 dark:text-white">{idx + 1}</td>
                      <td className="px-4 py-3.5">{siswa.nisn || "-"}</td>
                      <td className="px-4 py-3.5 font-medium text-slate-900 dark:text-white">
                        <div>{siswa.nama}</div>
                        {prevInfo && (
                          <div className="mt-1 text-[11px] font-normal flex items-center gap-1.5">
                            {prevInfo.status === "IZIN" ? (
                              <span className="text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-950/40 px-2 py-0.5 rounded-full border border-blue-200 dark:border-blue-900/50">
                                ℹ️ Izin pada jam {prevInfo.jamMulai}-{prevInfo.jamSelesai} (Dapat diubah jika siswa kembali)
                              </span>
                            ) : (
                              <span className="text-rose-600 dark:text-rose-400 bg-rose-50 dark:bg-rose-950/40 px-2 py-0.5 rounded-full border border-rose-200 dark:border-rose-900/50 flex items-center gap-1">
                                🔒 Terkunci: {prevInfo.status} (Jam {prevInfo.jamMulai}-{prevInfo.jamSelesai})
                                <button
                                  type="button"
                                  onClick={() => setUnlockedMap((prev) => ({ ...prev, [siswa.id]: true }))}
                                  className="underline font-semibold ml-1 text-rose-700 dark:text-rose-300 hover:text-rose-900"
                                >
                                  [Buka Kunci]
                                </button>
                              </span>
                            )}
                          </div>
                        )}
                      </td>
                      <td className="px-4 py-3.5">
                        <div className="flex items-center justify-center gap-2">
                          {(["HADIR", "SAKIT", "IZIN", "ALPA"] as const).map((st) => {
                            const isDisabledOption = isLocked && st !== currentStatus;
                            return (
                              <label
                                key={st}
                                className={`px-3 py-1.5 rounded-full text-xs font-semibold border transition-all ${
                                  isDisabledOption
                                    ? "bg-slate-100 dark:bg-slate-800 text-slate-400 border-slate-200 dark:border-slate-700 cursor-not-allowed opacity-50"
                                    : currentStatus === st
                                    ? st === "HADIR"
                                      ? "bg-emerald-600 text-white border-emerald-600 shadow-sm cursor-pointer"
                                      : st === "SAKIT"
                                      ? "bg-amber-500 text-white border-amber-500 shadow-sm cursor-pointer"
                                      : st === "IZIN"
                                      ? "bg-blue-600 text-white border-blue-600 shadow-sm cursor-pointer"
                                      : "bg-rose-600 text-white border-rose-600 shadow-sm cursor-pointer"
                                    : "bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:bg-slate-100 cursor-pointer"
                                }`}
                              >
                                <input
                                  type="radio"
                                  name={`status-desktop-${siswa.id}`}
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
                          placeholder={prevInfo?.keterangan ? `Keterangan: ${prevInfo.keterangan}` : "Alasan / Catatan..."}
                          value={attendance[siswa.id]?.keterangan ?? (prevInfo?.keterangan || "")}
                          onChange={(e) => handleKeteranganChange(siswa.id, e.target.value)}
                          className="w-full px-3 py-1.5 bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 rounded-xl text-xs text-slate-800 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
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
          <div className="pt-4 border-t border-slate-100 dark:border-slate-800 flex justify-end">
            <button
              onClick={handleSubmit}
              disabled={loading || filteredSiswas.length === 0 || (isCurrentJamOccupied && !isEditMode)}
              className={`w-full sm:w-auto px-7 py-3 rounded-full transition-all duration-200 shadow-md text-sm font-bold flex items-center justify-center gap-2.5 disabled:opacity-50 disabled:cursor-not-allowed active:scale-[0.98] touch-target select-none ${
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

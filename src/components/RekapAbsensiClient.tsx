"use client";

import { useState } from "react";
import { KopSurat } from "@/components/KopSurat";
import { getExcelSchoolHeader } from "@/lib/excel-utils";
import { FileText, FileSpreadsheet, Printer, RotateCcw, Search, Pencil, Loader2 } from "lucide-react";
import * as XLSX from "xlsx";
import { updateSingleAbsensiSiswa } from "@/app/actions/absensi";
import { toast } from "sonner";

interface RekapAbsensiClientProps {
  absensiDetails: any[];
  kelases: any[];
  jurusans: any[];
  pengaturan: any;
}

export function RekapAbsensiClient({
  absensiDetails,
  kelases,
  jurusans,
  pengaturan,
}: RekapAbsensiClientProps) {
  const [kelas, setKelas] = useState("");
  const [jurusan, setJurusan] = useState("");
  const [q, setQ] = useState("");
  const [rentang, setRentang] = useState<"harian" | "mingguan" | "bulanan">("bulanan");
  const [statusFilter, setStatusFilter] = useState<string>("KETIDAKHADIRAN");

  // State Edit Modal Rekap
  const [editingItem, setEditingItem] = useState<any | null>(null);
  const [editStatus, setEditStatus] = useState<"HADIR" | "SAKIT" | "IZIN" | "ALPA">("HADIR");
  const [editKeterangan, setEditKeterangan] = useState("");
  const [saving, setSaving] = useState(false);

  const handleOpenEdit = (item: any) => {
    setEditingItem(item);
    setEditStatus(item.status);
    setEditKeterangan(item.keterangan || "");
  };

  const handleSaveEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingItem) return;

    setSaving(true);
    const res = await updateSingleAbsensiSiswa(editingItem.id, editStatus, editKeterangan);
    setSaving(false);

    if (res.error) {
      toast.error(res.error);
    } else {
      setEditingItem(null);
      toast.success("Status presensi berhasil diperbarui!");
    }
  };

  const filteredData = absensiDetails.filter((item) => {
    if (kelas && item.siswa.kelasId !== kelas) return false;
    if (jurusan && item.siswa.kelas?.jurusan?.kode !== jurusan) return false;
    if (q && !item.siswa.nama.toLowerCase().includes(q.toLowerCase()) && !item.siswa.nisn.includes(q)) return false;

    // Filter Status Presensi
    if (statusFilter === "KETIDAKHADIRAN") {
      if (item.status === "HADIR") return false;
    } else if (statusFilter !== "SEMUA") {
      if (item.status !== statusFilter) return false;
    }

    if (rentang) {
      const tgl = new Date(item.absensi.tanggal);
      const now = new Date();
      if (rentang === "harian") {
        return tgl.toDateString() === now.toDateString();
      } else if (rentang === "mingguan") {
        const diffTime = Math.abs(now.getTime() - tgl.getTime());
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
        return diffDays <= 7;
      } else if (rentang === "bulanan") {
        return tgl.getMonth() === now.getMonth() && tgl.getFullYear() === now.getFullYear();
      }
    }
    return true;
  });

  const handleExportExcel = () => {
    // Header Info Sekolah
    const schoolHeader = getExcelSchoolHeader(pengaturan, "LAPORAN REKAPITULASI ABSENSI SISWA");

    const tableHeaders = [["No", "Tanggal", "NISN", "Nama Siswa", "Kelas", "Jurusan", "Status", "Keterangan"]];

    const rows = filteredData.map((d, i) => [
      i + 1,
      new Date(d.absensi.tanggal).toLocaleDateString("id-ID"),
      d.siswa.nisn,
      d.siswa.nama,
      d.siswa.kelas?.nama || "-",
      d.siswa.kelas?.jurusan?.nama || "-",
      d.status,
      d.keterangan || "-",
    ]);

    const worksheetData = [...schoolHeader, ...tableHeaders, ...rows];
    const worksheet = XLSX.utils.aoa_to_sheet(worksheetData);
    
    // Auto adjust column widths
    const maxWidths = [5, 12, 12, 25, 15, 20, 15, 25];
    worksheet["!cols"] = maxWidths.map(w => ({ wch: w }));
    
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "Rekap Absensi");
    XLSX.writeFile(workbook, `Rekap_Absensi_${new Date().toISOString().slice(0, 10)}.xlsx`);
  };

  const handlePrintPDF = () => {
    window.print();
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      {/* Header Cetak Kop Surat (Tampak hanya saat Cetak/PDF) */}
      <KopSurat pengaturan={pengaturan} />
      <div className="mt-4 text-center hidden print:block">
        <h2 className="text-base font-bold underline uppercase">LAPORAN REKAPITULASI ABSENSI SISWA</h2>
      </div>

      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 print:hidden">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Rekapitulasi Absensi</h1>
          <p className="text-gray-500 text-sm mt-1">Laporan rekap presensi siswa berdasarkan filter waktu dan kelas.</p>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={handleExportExcel}
            className="px-4 py-2 bg-emerald-600 text-white rounded-xl hover:bg-emerald-700 transition-colors shadow-sm text-sm font-medium flex items-center gap-2"
          >
            <FileSpreadsheet size={16} />
            Export Excel
          </button>
          <button
            onClick={handlePrintPDF}
            className="px-4 py-2 bg-blue-600 text-white rounded-xl hover:bg-blue-700 transition-colors shadow-sm text-sm font-medium flex items-center gap-2"
          >
            <Printer size={16} />
            Cetak PDF
          </button>
        </div>
      </div>

      {/* Filter Options */}
      <div className="bg-white p-5 rounded-2xl border border-gray-100 shadow-sm grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 print:hidden">
        <div>
          <label className="block text-xs font-semibold text-gray-700 mb-1">Filter Waktu</label>
          <select
            value={rentang}
            onChange={(e: any) => setRentang(e.target.value)}
            className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-xl text-sm font-medium"
          >
            <option value="harian">Harian (Hari Ini)</option>
            <option value="mingguan">Mingguan (7 Hari Terakhir)</option>
            <option value="bulanan">Bulanan (Bulan Ini)</option>
          </select>
        </div>

        <div>
          <label className="block text-xs font-semibold text-gray-700 mb-1">Status Kehadiran</label>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-xl text-sm font-semibold text-blue-700 dark:text-blue-400"
          >
            <option value="KETIDAKHADIRAN">⚠️ Hanya Ketidakhadiran (S, I, A)</option>
            <option value="SEMUA">📋 Semua Status (S, I, A, H)</option>
            <option value="SAKIT">🤒 Hanya Sakit (S)</option>
            <option value="IZIN">📩 Hanya Izin (I)</option>
            <option value="ALPA">❌ Hanya Alpa (A)</option>
            <option value="HADIR">✅ Hanya Hadir (H)</option>
          </select>
        </div>

        <div>
          <label className="block text-xs font-semibold text-gray-700 mb-1">Filter Kelas</label>
          <select
            value={kelas}
            onChange={(e) => setKelas(e.target.value)}
            className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-xl text-sm font-medium"
          >
            <option value="">Semua Kelas</option>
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
            value={jurusan}
            onChange={(e) => setJurusan(e.target.value)}
            className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-xl text-sm font-medium"
          >
            <option value="">Semua Jurusan</option>
            {jurusans.map((j) => (
              <option key={j.id} value={j.kode}>
                {j.nama} ({j.kode})
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-xs font-semibold text-gray-700 mb-1">Cari Nama / NISN</label>
          <div className="relative">
            <Search className="absolute left-3 top-2.5 text-gray-400" size={16} />
            <input
              type="text"
              placeholder="Cari nama..."
              value={q}
              onChange={(e) => setQ(e.target.value)}
              className="w-full pl-9 pr-3 py-2 bg-gray-50 border border-gray-200 rounded-xl text-sm"
            />
          </div>
        </div>
      </div>

      {/* Tabel Data Rekap */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden p-6 space-y-4 print:shadow-none print:border-none print:p-0 print:bg-transparent print:rounded-none">
        <div className="overflow-x-auto print:overflow-visible">
          <table className="w-full text-left text-sm text-gray-600 print:!text-black print:text-xs print:border-collapse print:border print:border-black">
            <thead className="bg-gray-50 text-gray-700 text-xs uppercase font-semibold print:bg-transparent print:!text-black">
              <tr>
                <th className="px-4 py-3 print:border print:border-black">No</th>
                <th className="px-4 py-3 print:border print:border-black">Tanggal</th>
                <th className="px-4 py-3 print:border print:border-black">NISN</th>
                <th className="px-4 py-3 print:border print:border-black">Nama Siswa</th>
                <th className="px-4 py-3 print:border print:border-black">Kelas</th>
                <th className="px-4 py-3 text-center print:border print:border-black">Status</th>
                <th className="px-4 py-3 print:border print:border-black">Keterangan</th>
                <th className="px-4 py-3 text-center print:hidden">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 print:divide-none">
              {filteredData.length === 0 ? (
                <tr>
                  <td colSpan={8} className="px-6 py-8 text-center text-gray-400 print:border print:border-black print:!text-black">
                    Tidak ada data rekap absensi untuk filter ini
                  </td>
                </tr>
              ) : (
                filteredData.map((d, idx) => (
                  <tr key={d.id} className="hover:bg-gray-50/50 print:border-black print:bg-transparent">
                    <td className="px-4 py-3 font-medium text-gray-900 print:border print:border-black print:!text-black">{idx + 1}</td>
                    <td className="px-4 py-3 print:border print:border-black print:!text-black">{new Date(d.absensi.tanggal).toLocaleDateString("id-ID")}</td>
                    <td className="px-4 py-3 print:border print:border-black print:!text-black">{d.siswa.nisn}</td>
                    <td className="px-4 py-3 font-medium text-gray-900 print:border print:border-black print:!text-black">{d.siswa.nama}</td>
                    <td className="px-4 py-3 print:border print:border-black print:!text-black">{d.siswa.kelas?.nama || "-"}</td>
                    <td className="px-4 py-3 text-center font-bold print:border print:border-black">
                      <span
                        className={`px-2.5 py-0.5 rounded-full text-xs print:bg-transparent print:p-0 print:!text-black ${
                          d.status === "HADIR"
                            ? "bg-emerald-100 text-emerald-700"
                            : d.status === "SAKIT"
                            ? "bg-amber-100 text-amber-700"
                            : d.status === "IZIN"
                            ? "bg-blue-100 text-blue-700"
                            : "bg-rose-100 text-rose-700"
                        }`}
                      >
                        {d.status}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-xs text-gray-500 print:border print:border-black print:!text-black">{d.keterangan || "-"}</td>
                    <td className="px-4 py-3 text-center print:hidden">
                      <button
                        onClick={() => handleOpenEdit(d)}
                        className="p-1.5 text-gray-500 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors inline-flex items-center gap-1 text-xs font-semibold"
                        title="Edit Status Presensi Siswa Ini"
                      >
                        <Pencil size={14} />
                        <span>Edit</span>
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal Edit Record Presensi Siswa Rekap (M3 Mobile-First Bottom Sheet / Dialog) */}
      {editingItem && (
        <div className="fixed inset-0 bg-slate-950/50 backdrop-blur-sm z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 animate-in fade-in duration-200">
          <div 
            className="bg-white dark:bg-slate-900 rounded-t-[28px] sm:rounded-3xl p-5 sm:p-6 max-w-md w-full shadow-2xl space-y-4 border-t sm:border border-slate-200/80 dark:border-slate-800 animate-in slide-in-from-bottom sm:zoom-in-95 duration-200"
            style={{ paddingBottom: "env(safe-area-inset-bottom, 0px)" }}
          >
            {/* Mobile Drag Indicator */}
            <div className="w-full flex justify-center pt-1 pb-1 sm:hidden">
              <div className="w-10 h-1 bg-slate-300 dark:bg-slate-700 rounded-full" />
            </div>

            <div className="flex items-center justify-between">
              <h3 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white">Perbaiki Absensi Siswa</h3>
              <button
                type="button"
                onClick={() => setEditingItem(null)}
                className="p-1.5 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
              >
                ✕
              </button>
            </div>

            <div className="p-3 bg-slate-50 dark:bg-slate-800/60 rounded-2xl space-y-1 text-xs text-slate-600 dark:text-slate-300 border border-slate-100 dark:border-slate-800">
              <p><strong>Nama:</strong> {editingItem.siswa?.nama}</p>
              <p><strong>Kelas:</strong> {editingItem.siswa?.kelas?.nama || "-"}</p>
              <p><strong>Tanggal:</strong> {new Date(editingItem.absensi?.tanggal).toLocaleDateString("id-ID")}</p>
            </div>

            <form onSubmit={handleSaveEdit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Status Kehadiran</label>
                <select
                  value={editStatus}
                  onChange={(e: any) => setEditStatus(e.target.value)}
                  className="w-full px-3.5 h-11 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl text-sm font-semibold text-slate-800 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500/20 transition-all"
                >
                  <option value="HADIR">HADIR (H)</option>
                  <option value="SAKIT">SAKIT (S)</option>
                  <option value="IZIN">IZIN (I)</option>
                  <option value="ALPA">ALPA (A)</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Catatan / Keterangan</label>
                <input
                  type="text"
                  value={editKeterangan}
                  onChange={(e) => setEditKeterangan(e.target.value)}
                  placeholder="Misal: Surat Dokter, Ada Acara Keluarga..."
                  className="w-full px-3.5 h-11 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500/20 transition-all"
                />
              </div>

              <div className="pt-3 flex items-center justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() => setEditingItem(null)}
                  className="px-5 py-2.5 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 rounded-full text-xs sm:text-sm font-semibold transition-all active:scale-95"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="px-6 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-full text-xs sm:text-sm font-bold shadow-md shadow-blue-500/25 transition-all flex items-center gap-2 disabled:opacity-50 active:scale-95"
                >
                  {saving && <Loader2 size={16} className="animate-spin" />}
                  Simpan Perubahan
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

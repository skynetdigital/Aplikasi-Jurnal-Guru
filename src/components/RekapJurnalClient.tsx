"use client";

import { useState } from "react";
import { KopSurat } from "@/components/KopSurat";
import { getExcelSchoolHeader } from "@/lib/excel-utils";
import { FileSpreadsheet, Printer, Search, BookOpen, Clock, User, Calendar } from "lucide-react";
import * as XLSX from "xlsx";

interface RekapJurnalClientProps {
  jurnals: any[];
  kelases: any[];
  pengaturan: any;
}

export function RekapJurnalClient({ jurnals, kelases, pengaturan }: RekapJurnalClientProps) {
  const [rentang, setRentang] = useState<"harian" | "mingguan" | "bulanan">("bulanan");
  const [kelas, setKelas] = useState("");
  const [q, setQ] = useState("");

  const filteredData = jurnals.filter((j) => {
    if (kelas && j.kelasId !== kelas) return false;
    if (q && !j.materi.toLowerCase().includes(q.toLowerCase()) && !j.guru.nama.toLowerCase().includes(q.toLowerCase())) return false;

    if (rentang) {
      const tgl = new Date(j.tanggal);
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
    const schoolHeader = getExcelSchoolHeader(pengaturan, "LAPORAN REKAPITULASI JURNAL MENGAJAR GURU");

    const tableHeaders = [["No", "Tanggal", "Kelas", "Mata Pelajaran", "Guru Pengampu", "Jam Ke-", "Status Pembelajaran", "Materi Pembelajaran", "Catatan"]];

    const rows = filteredData.map((j, i) => [
      i + 1,
      new Date(j.tanggal).toLocaleDateString("id-ID"),
      j.kelas?.nama || "-",
      j.mapel?.nama || "-",
      j.guru?.nama || "-",
      `${j.jamMulai} - ${j.jamSelesai}`,
      j.statusPembelajaran,
      j.materi,
      j.catatan || "-",
    ]);

    const worksheetData = [...schoolHeader, ...tableHeaders, ...rows];
    const worksheet = XLSX.utils.aoa_to_sheet(worksheetData);
    
    // Auto adjust column widths
    const maxWidths = [5, 12, 15, 25, 25, 15, 20, 30, 20];
    worksheet["!cols"] = maxWidths.map(w => ({ wch: w }));
    
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "Rekap Jurnal Guru");
    XLSX.writeFile(workbook, `Rekap_Jurnal_Guru_${new Date().toISOString().slice(0, 10)}.xlsx`);
  };

  const handlePrintPDF = () => {
    window.print();
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-500 pb-12">
      {/* Header Cetak Kop Surat */}
      <KopSurat pengaturan={pengaturan} />
      <div className="mt-4 text-center hidden print:block">
        <h2 className="text-base font-bold underline uppercase">LAPORAN REKAPITULASI JURNAL MENGAJAR GURU</h2>
      </div>

      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 print:hidden">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white">Rekapitulasi Jurnal Guru</h1>
          <p className="text-slate-500 dark:text-slate-400 text-xs sm:text-sm mt-0.5">Laporan rekap kegiatan pembelajaran harian, mingguan, dan bulanan.</p>
        </div>
        <div className="flex items-center gap-2.5 w-full sm:w-auto">
          <button
            onClick={handleExportExcel}
            className="flex-1 sm:flex-none px-4 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-full transition-all shadow-sm text-xs sm:text-sm font-semibold flex items-center justify-center gap-2 active:scale-95 touch-target"
          >
            <FileSpreadsheet size={16} />
            Export Excel
          </button>
          <button
            onClick={handlePrintPDF}
            className="flex-1 sm:flex-none px-4 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-full transition-all shadow-sm text-xs sm:text-sm font-semibold flex items-center justify-center gap-2 active:scale-95 touch-target"
          >
            <Printer size={16} />
            Cetak PDF
          </button>
        </div>
      </div>

      {/* Filter M3 Container */}
      <div className="bg-white dark:bg-slate-900 p-4 sm:p-5 rounded-[24px] border border-slate-200/80 dark:border-slate-800 shadow-sm grid grid-cols-1 sm:grid-cols-3 gap-3 print:hidden">
        <div>
          <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">Filter Waktu</label>
          <select
            value={rentang}
            onChange={(e: any) => setRentang(e.target.value)}
            className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 rounded-2xl text-xs sm:text-sm font-medium text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
          >
            <option value="harian">Harian (Hari Ini)</option>
            <option value="mingguan">Mingguan (7 Hari Terakhir)</option>
            <option value="bulanan">Bulanan (Bulan Ini)</option>
          </select>
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">Filter Kelas</label>
          <select
            value={kelas}
            onChange={(e) => setKelas(e.target.value)}
            className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 rounded-2xl text-xs sm:text-sm font-medium text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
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
          <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">Cari Materi / Guru</label>
          <div className="relative">
            <Search className="absolute left-3.5 top-3 text-slate-400" size={16} />
            <input
              type="text"
              placeholder="Cari materi atau nama guru..."
              value={q}
              onChange={(e) => setQ(e.target.value)}
              className="w-full pl-9 pr-3.5 py-2.5 bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 rounded-2xl text-xs sm:text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
            />
          </div>
        </div>
      </div>

      {/* Mobile Card View (sm:hidden) */}
      <div className="sm:hidden space-y-3 print:hidden">
        {filteredData.length === 0 ? (
          <div className="bg-white dark:bg-slate-900 rounded-[24px] border border-slate-200/80 dark:border-slate-800 p-8 text-center text-slate-400 text-sm">
            Tidak ada rekap jurnal ditemukan untuk filter ini
          </div>
        ) : (
          filteredData.map((j) => (
            <div
              key={j.id}
              className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 p-4 shadow-sm space-y-2.5"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="px-2.5 py-0.5 bg-blue-50 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300 text-xs rounded-full font-semibold">
                  {j.kelas?.nama}
                </span>
                <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400 flex items-center gap-1">
                  <Calendar size={12} />
                  {new Date(j.tanggal).toLocaleDateString("id-ID", { day: "numeric", month: "short", year: "numeric" })}
                </span>
              </div>

              <div>
                <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
                  <BookOpen size={14} className="text-blue-600 dark:text-blue-400 shrink-0" />
                  {j.mapel?.nama}
                </h3>
                <p className="text-xs text-slate-600 dark:text-slate-400 mt-1 line-clamp-2">
                  <span className="font-semibold text-slate-700 dark:text-slate-300">Materi: </span>
                  {j.materi}
                </p>
              </div>

              <div className="pt-2 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
                <div className="flex items-center gap-1.5 truncate max-w-[65%]">
                  <User size={13} className="shrink-0 text-slate-400" />
                  <span className="truncate">{j.guru?.nama}</span>
                </div>
                <div className="flex items-center gap-1 shrink-0 text-[11px]">
                  <Clock size={12} className="text-slate-400" />
                  <span>{j.jamMulai}-{j.jamSelesai}</span>
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Tabel Rekap (Desktop & Print) */}
      <div className="hidden sm:block print:block bg-white dark:bg-slate-900 rounded-[28px] border border-slate-200/80 dark:border-slate-800 shadow-sm overflow-hidden p-6 space-y-4 print:shadow-none print:border-none print:p-0 print:bg-transparent print:rounded-none">
        <div className="overflow-x-auto print:overflow-visible">
          <table className="w-full text-left text-sm text-slate-600 dark:text-slate-300 print:!text-black print:text-xs print:border-collapse print:border print:border-black">
            <thead className="bg-slate-50 dark:bg-slate-800/60 text-slate-700 dark:text-slate-200 text-xs uppercase font-semibold print:bg-transparent print:!text-black">
              <tr>
                <th className="px-4 py-3 print:border print:border-black">No</th>
                <th className="px-4 py-3 print:border print:border-black">Tanggal</th>
                <th className="px-4 py-3 print:border print:border-black">Kelas</th>
                <th className="px-4 py-3 print:border print:border-black">Mapel</th>
                <th className="px-4 py-3 print:border print:border-black">Guru</th>
                <th className="px-4 py-3 print:border print:border-black">Jam Ke-</th>
                <th className="px-4 py-3 print:border print:border-black">Status</th>
                <th className="px-4 py-3 print:border print:border-black">Materi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800 print:divide-none">
              {filteredData.length === 0 ? (
                <tr>
                  <td colSpan={8} className="px-6 py-8 text-center text-slate-400 print:border print:border-black print:!text-black">
                    Tidak ada rekap jurnal ditemukan untuk filter ini
                  </td>
                </tr>
              ) : (
                filteredData.map((j, idx) => (
                  <tr key={j.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/50 transition-colors print:border-black print:bg-transparent">
                    <td className="px-4 py-3 font-medium text-slate-900 dark:text-white print:border print:border-black print:!text-black">{idx + 1}</td>
                    <td className="px-4 py-3 print:border print:border-black print:!text-black">{new Date(j.tanggal).toLocaleDateString("id-ID")}</td>
                    <td className="px-4 py-3 font-semibold print:border print:border-black print:!text-black">{j.kelas.nama}</td>
                    <td className="px-4 py-3 print:border print:border-black print:!text-black">{j.mapel.nama}</td>
                    <td className="px-4 py-3 font-medium print:border print:border-black print:!text-black">{j.guru.nama}</td>
                    <td className="px-4 py-3 print:border print:border-black print:!text-black">{j.jamMulai} - {j.jamSelesai}</td>
                    <td className="px-4 py-3 print:border print:border-black print:!text-black">
                      <span className="px-2.5 py-0.5 bg-blue-50 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300 text-xs rounded-full font-medium print:bg-transparent print:p-0 print:!text-black">
                        {j.statusPembelajaran}
                      </span>
                    </td>
                    <td className="px-4 py-3 max-w-xs truncate print:border print:border-black print:!text-black">{j.materi}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

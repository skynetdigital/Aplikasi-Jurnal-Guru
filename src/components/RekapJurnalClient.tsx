"use client";

import { useState } from "react";
import { FileSpreadsheet, Printer, Search } from "lucide-react";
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
    const schoolHeader = [
      [(pengaturan?.nama || "SMA NEGERI 1 INDONESIA").toUpperCase()],
      [pengaturan?.alamat || "Jl. Pendidikan No. 123"],
      [`Telp: ${pengaturan?.noTelp || "-"} | Email: ${pengaturan?.email || "-"} | Web: ${pengaturan?.website || "-"}`],
      [""],
      ["LAPORAN REKAPITULASI JURNAL MENGAJAR GURU"],
      [`Tanggal Export: ${new Date().toLocaleDateString("id-ID")}`],
      [""],
    ];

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
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "Rekap Jurnal Guru");
    XLSX.writeFile(workbook, `Rekap_Jurnal_Guru_${new Date().toISOString().slice(0, 10)}.xlsx`);
  };

  const handlePrintPDF = () => {
    window.print();
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      {/* Header Cetak Kop Surat */}
      <div className="hidden print:flex items-center gap-4 border-b-2 border-black pb-4 mb-6">
        <div className="w-20 h-20 flex-shrink-0 flex items-center justify-center">
          {pengaturan?.logoUrl && (
            <img src={pengaturan.logoUrl} alt="Logo Sekolah" className="w-full h-full object-contain" />
          )}
        </div>
        <div className="flex-1 text-center">
          <h1 className="text-2xl font-bold uppercase">{pengaturan?.nama || "SMA NEGERI 1 INDONESIA"}</h1>
          <p className="text-xs">{pengaturan?.alamat || "Jl. Pendidikan No. 123"}</p>
          <p className="text-xs">
            Telp: {pengaturan?.noTelp || "-"} | Email: {pengaturan?.email || "-"} | Web: {pengaturan?.website || "-"}
          </p>
        </div>
        <div className="w-20 h-20 flex-shrink-0"></div>
      </div>
      <div className="mt-4 text-center hidden print:block">
        <h2 className="text-base font-bold underline uppercase">LAPORAN REKAPITULASI JURNAL MENGAJAR GURU</h2>
      </div>

      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 print:hidden">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Rekapitulasi Jurnal Guru</h1>
          <p className="text-gray-500 text-sm mt-1">Laporan rekap kegiatan pembelajaran harian, mingguan, dan bulanan.</p>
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

      {/* Filter */}
      <div className="bg-white p-5 rounded-2xl border border-gray-100 shadow-sm grid grid-cols-1 sm:grid-cols-3 gap-3 print:hidden">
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
          <label className="block text-xs font-semibold text-gray-700 mb-1">Cari Materi / Guru</label>
          <div className="relative">
            <Search className="absolute left-3 top-2.5 text-gray-400" size={16} />
            <input
              type="text"
              placeholder="Cari materi atau nama guru..."
              value={q}
              onChange={(e) => setQ(e.target.value)}
              className="w-full pl-9 pr-3 py-2 bg-gray-50 border border-gray-200 rounded-xl text-sm"
            />
          </div>
        </div>
      </div>

      {/* Tabel Rekap */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden p-6 space-y-4 print:shadow-none print:border-none print:p-0">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm text-gray-600 print:text-black print:text-xs">
            <thead className="bg-gray-50 text-gray-700 text-xs uppercase font-semibold print:bg-gray-200 print:text-black">
              <tr>
                <th className="px-4 py-3">No</th>
                <th className="px-4 py-3">Tanggal</th>
                <th className="px-4 py-3">Kelas</th>
                <th className="px-4 py-3">Mapel</th>
                <th className="px-4 py-3">Guru</th>
                <th className="px-4 py-3">Jam Ke-</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Materi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 print:divide-gray-300">
              {filteredData.length === 0 ? (
                <tr>
                  <td colSpan={8} className="px-6 py-8 text-center text-gray-400">
                    Tidak ada rekap jurnal ditemukan untuk filter ini
                  </td>
                </tr>
              ) : (
                filteredData.map((j, idx) => (
                  <tr key={j.id} className="hover:bg-gray-50/50">
                    <td className="px-4 py-3 font-medium text-gray-900">{idx + 1}</td>
                    <td className="px-4 py-3">{new Date(j.tanggal).toLocaleDateString("id-ID")}</td>
                    <td className="px-4 py-3 font-semibold">{j.kelas.nama}</td>
                    <td className="px-4 py-3">{j.mapel.nama}</td>
                    <td className="px-4 py-3 font-medium">{j.guru.nama}</td>
                    <td className="px-4 py-3">{j.jamMulai} - {j.jamSelesai}</td>
                    <td className="px-4 py-3">
                      <span className="px-2 py-0.5 bg-blue-50 text-blue-700 text-xs rounded font-medium print:bg-none">
                        {j.statusPembelajaran}
                      </span>
                    </td>
                    <td className="px-4 py-3 max-w-xs truncate">{j.materi}</td>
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

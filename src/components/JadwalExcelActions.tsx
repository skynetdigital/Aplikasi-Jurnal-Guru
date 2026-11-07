"use client";

import { useState, useRef } from "react";
import * as XLSX from "xlsx";
import { Upload, FileDown, Loader2 } from "lucide-react";
import { importJadwals } from "@/app/actions/jadwal";
import { toast } from "sonner";

export function JadwalExcelActions() {
  const [loading, setLoading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleDownloadTemplate = () => {
    const data = [
      {
        hari: "Senin",
        jam_ke: 1,
        jam_mulai: "07:00",
        jam_selesai: "07:45",
        kelas: "X IPA 1",
        mapel: "Matematika Wajib",
        guru_nip: "198001012005011001",
        guru_nama: "Budi Santoso, M.Pd.",
      },
      {
        hari: "Senin",
        jam_ke: 2,
        jam_mulai: "07:45",
        jam_selesai: "08:30",
        kelas: "X IPA 1",
        mapel: "Bahasa Indonesia",
        guru_nip: "198202022006022002",
        guru_nama: "Siti Aminah, S.Pd.",
      },
    ];

    const worksheet = XLSX.utils.json_to_sheet(data);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "Template Jadwal Kelas");

    // Auto adjust column widths
    const maxWidths = [12, 10, 12, 12, 15, 22, 22, 25];
    worksheet["!cols"] = maxWidths.map((w) => ({ wch: w }));

    XLSX.writeFile(workbook, "Template_Jadwal_Kelas.xlsx");
  };

  const handleImport = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setLoading(true);
    const reader = new FileReader();

    reader.onload = async (evt) => {
      try {
        const bstr = evt.target?.result;
        const workbook = XLSX.read(bstr, { type: "binary" });
        const wsname = workbook.SheetNames[0];
        const ws = workbook.Sheets[wsname];

        const rawData = XLSX.utils.sheet_to_json(ws);
        const data = JSON.parse(JSON.stringify(rawData));

        const res = await importJadwals(data);

        if (res?.error) {
          toast.error(res.error);
        } else if (res?.success) {
          let msg = `Berhasil mengimport ${res.count} jadwal pelajaran baru.`;
          if (res.errors && res.errors.length > 0) {
            msg += `\n\nCatatan Peringatan/Bentrok (${res.errors.length}):\n` + res.errors.join("\n");
          }
          toast(msg);
        }
      } catch (error) {
        toast.error("Gagal membaca file Excel. Pastikan format sesuai template.");
      } finally {
        setLoading(false);
        if (fileInputRef.current) {
          fileInputRef.current.value = "";
        }
      }
    };

    reader.readAsBinaryString(file);
  };

  return (
    <div className="flex items-center gap-2 w-full sm:w-auto">
      <input
        type="file"
        accept=".xlsx, .xls"
        className="hidden"
        ref={fileInputRef}
        onChange={handleImport}
      />

      <button
        onClick={() => fileInputRef.current?.click()}
        disabled={loading}
        className="flex-1 sm:flex-none items-center justify-center gap-2 px-4 h-11 bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-700 text-slate-700 dark:text-slate-200 rounded-full hover:bg-slate-50 dark:hover:bg-slate-800 transition-all shadow-xs text-xs sm:text-sm font-semibold flex disabled:opacity-70 disabled:cursor-not-allowed active:scale-95"
      >
        {loading ? <Loader2 size={16} className="animate-spin" /> : <Upload size={16} />}
        <span>{loading ? "Memproses..." : "Import Jadwal"}</span>
      </button>

      <button
        onClick={handleDownloadTemplate}
        className="flex-1 sm:flex-none items-center justify-center gap-2 px-4 h-11 bg-blue-50/80 dark:bg-blue-950/50 border border-blue-200/70 dark:border-blue-900/50 text-blue-700 dark:text-blue-300 rounded-full hover:bg-blue-100 dark:hover:bg-blue-900/70 transition-all shadow-xs text-xs sm:text-sm font-semibold flex active:scale-95"
      >
        <FileDown size={16} />
        <span>Template Jadwal</span>
      </button>
    </div>
  );
}

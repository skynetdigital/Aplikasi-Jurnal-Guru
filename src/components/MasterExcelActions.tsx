"use client";

import { useState, useRef } from "react";
import * as XLSX from "xlsx";
import { Upload, FileDown, Loader2 } from "lucide-react";
import { importMapels, importJurusans, importKelases } from "@/app/actions/pengaturan";
import { toast } from "sonner";

interface MasterExcelActionsProps {
  type: "mapel" | "jurusan" | "kelas";
}

export function MasterExcelActions({ type }: MasterExcelActionsProps) {
  const [loading, setLoading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleDownloadTemplate = () => {
    let data: any[] = [];

    if (type === "mapel") {
      data = [
        { nama: "Matematika Wajib", kode: "MTK" },
        { nama: "Bahasa Indonesia", kode: "BINDO" },
        { nama: "Bahasa Inggris", kode: "BING" },
      ];
    } else if (type === "jurusan") {
      data = [
        { nama: "Ilmu Pengetahuan Alam", kode: "IPA" },
        { nama: "Ilmu Pengetahuan Sosial", kode: "IPS" },
        { nama: "Bahasa dan Budaya", kode: "BAHASA" },
      ];
    } else if (type === "kelas") {
      data = [
        { nama: "X IPA 1", tingkat: 10, jurusan: "IPA" },
        { nama: "XI IPS 2", tingkat: 11, jurusan: "IPS" },
      ];
    }

    const worksheet = XLSX.utils.json_to_sheet(data);
    
    // Auto adjust column widths
    const maxWidths = type === "mapel" ? [25, 10] : type === "jurusan" ? [30, 10] : [15, 10, 10];
    worksheet["!cols"] = maxWidths.map(w => ({ wch: w }));
    
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, `Template_${type}`);

    XLSX.writeFile(workbook, `Template_Master_${type}.xlsx`);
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

        let res;
        if (type === "mapel") {
          res = await importMapels(data);
        } else if (type === "jurusan") {
          res = await importJurusans(data);
        } else if (type === "kelas") {
          res = await importKelases(data);
        }

        if (res?.error) {
          toast.error(res.error);
        } else if (res?.success) {
          toast.success(`Berhasil meng-import ${res.count} data ${type} baru.`);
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
    <div className="flex items-center gap-2">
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
        className="px-3.5 py-2 bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-700 text-slate-700 dark:text-slate-200 rounded-full hover:bg-slate-50 dark:hover:bg-slate-800 transition-all text-xs font-semibold flex items-center gap-1.5 disabled:opacity-50 active:scale-95"
      >
        {loading ? <Loader2 size={14} className="animate-spin" /> : <Upload size={14} />}
        <span>{loading ? "Memproses..." : `Import ${type}`}</span>
      </button>

      <button
        onClick={handleDownloadTemplate}
        className="px-3.5 py-2 bg-blue-50/80 dark:bg-blue-950/50 border border-blue-200/70 dark:border-blue-900/50 text-blue-700 dark:text-blue-300 rounded-full hover:bg-blue-100 dark:hover:bg-blue-900/70 transition-all text-xs font-semibold flex items-center gap-1.5 active:scale-95"
      >
        <FileDown size={14} />
        <span>Template {type}</span>
      </button>
    </div>
  );
}

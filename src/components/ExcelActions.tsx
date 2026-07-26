"use client";

import { useState, useRef } from "react";
import * as XLSX from "xlsx";
import { Upload, FileDown, Loader2 } from "lucide-react";
import { importGurus, importSiswas } from "@/app/actions/bulk-import";
import { toast } from "sonner";

interface ExcelActionsProps {
  type: "guru" | "siswa";
}

export function ExcelActions({ type }: ExcelActionsProps) {
  const [loading, setLoading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleDownloadTemplate = () => {
    let data;
    if (type === "guru") {
      data = [
        { nama: "Budi Santoso, M.Pd.", nip: "198001012005011001", mapel: "Matematika Wajib", role: "GURU_MAPEL" },
        { nama: "Siti Aminah, S.Pd.", nip: "198202022006022002", mapel: "Bahasa Indonesia", role: "WALI_KELAS" },
      ];
    } else {
      data = [
        { nisn: "0012345678", nama: "Ahmad", kelas: "X IPA 1", jurusan: "IPA" },
        { nisn: "0012345679", nama: "Dewi", kelas: "X IPS 1", jurusan: "IPS" },
      ];
    }

    const worksheet = XLSX.utils.json_to_sheet(data);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, `Data ${type}`);
    
    // Auto adjust column widths
    const maxWidths = type === "guru" ? [25, 22, 22, 18] : [15, 25, 15, 15];
    worksheet["!cols"] = maxWidths.map(w => ({ wch: w }));
    
    // Add Autofilter
    if (worksheet["!ref"]) {
      worksheet["!autofilter"] = { ref: worksheet["!ref"] };
    }

    XLSX.writeFile(workbook, `Template_Data_${type}.xlsx`);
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
        
        // Konversi ke JSON array dan pastikan menjadi plain object murni
        const rawData = XLSX.utils.sheet_to_json(ws);
        const data = JSON.parse(JSON.stringify(rawData));
        
        let res;
        if (type === "guru") {
          res = await importGurus(data);
        } else {
          res = await importSiswas(data);
        }

        if (res?.error) {
          toast.error(res.error);
        } else if (res?.success) {
          toast.success(`Berhasil mengimport ${res.count} data ${type} baru.`);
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
        className="flex-1 sm:flex-none items-center justify-center gap-2 px-4 py-2 bg-white border border-gray-200 text-gray-700 rounded-xl hover:bg-gray-50 transition-colors shadow-sm text-sm font-medium flex disabled:opacity-70 disabled:cursor-not-allowed"
      >
        {loading ? <Loader2 size={16} className="animate-spin" /> : <Upload size={16} />}
        {loading ? "Memproses..." : "Import"}
      </button>

      <button 
        onClick={handleDownloadTemplate}
        className="flex-1 sm:flex-none items-center justify-center gap-2 px-4 py-2 bg-white border border-gray-200 text-blue-600 rounded-xl hover:bg-blue-50 transition-colors shadow-sm text-sm font-medium flex"
      >
        <FileDown size={16} />
        Unduh Template
      </button>
    </div>
  );
}

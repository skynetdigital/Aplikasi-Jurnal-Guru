"use client";

import { useState, useRef } from "react";
import * as XLSX from "xlsx";
import { Upload, FileDown, Loader2 } from "lucide-react";
import { importNilai } from "@/app/actions/nilai";
import { toast } from "sonner";

interface NilaiExcelActionsProps {
  currentKelasName?: string;
  currentMapelName?: string;
  studentsInKelas?: any[];
}

export function NilaiExcelActions({
  currentKelasName = "",
  currentMapelName = "",
  studentsInKelas = [],
}: NilaiExcelActionsProps) {
  const [loading, setLoading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleDownloadTemplate = () => {
    let data = [];

    if (studentsInKelas.length > 0) {
      // Jika guru sudah memilih kelas, buatkan template otomatis berisi nama & NISN seluruh siswa kelas tersebut!
      data = studentsInKelas.map((s, i) => ({
        no: i + 1,
        nisn: s.nisn,
        nama_siswa: s.nama,
        kelas: currentKelasName || s.kelas?.nama || "-",
        mapel: currentMapelName || "Matematika Wajib",
        kategori: "HARIAN",
        nama_penilaian: "Tugas 1",
        nilai: 85,
      }));
    } else {
      // Template sampel standar
      data = [
        {
          no: 1,
          nisn: "1001",
          nama_siswa: "Ahmad Dahlan",
          kelas: "X IPA 1",
          mapel: "Matematika Wajib",
          kategori: "HARIAN",
          nama_penilaian: "UH 1",
          nilai: 88,
        },
        {
          no: 2,
          nisn: "1002",
          nama_siswa: "Siti Rahma",
          kelas: "X IPA 1",
          mapel: "Matematika Wajib",
          kategori: "HARIAN",
          nama_penilaian: "UH 1",
          nilai: 92,
        },
      ];
    }

    const worksheet = XLSX.utils.json_to_sheet(data);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "Template Input Nilai");

    // Auto adjust column widths
    const maxWidths = [6, 15, 25, 15, 22, 12, 18, 10];
    worksheet["!cols"] = maxWidths.map((w) => ({ wch: w }));

    const fileName = currentKelasName
      ? `Template_Nilai_${currentKelasName.replace(/\s+/g, "_")}.xlsx`
      : "Template_Input_Nilai_Siswa.xlsx";

    XLSX.writeFile(workbook, fileName);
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

        const res = await importNilai(data);

        if (res?.error) {
          toast.error(res.error);
        } else if (res?.success) {
          let msg = `Berhasil mengimport ${res.count} data nilai siswa.`;
          if (res.errors && res.errors.length > 0) {
            msg += `\n\nCatatan (${res.errors.length}):\n` + res.errors.join("\n");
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
        className="flex-1 sm:flex-none items-center justify-center gap-2 px-4 py-2 bg-white border border-gray-200 text-gray-700 rounded-xl hover:bg-gray-50 transition-colors shadow-sm text-sm font-medium flex disabled:opacity-70 disabled:cursor-not-allowed"
      >
        {loading ? <Loader2 size={16} className="animate-spin" /> : <Upload size={16} />}
        {loading ? "Memproses..." : "Import Nilai"}
      </button>

      <button
        onClick={handleDownloadTemplate}
        className="flex-1 sm:flex-none items-center justify-center gap-2 px-4 py-2 bg-white border border-gray-200 text-blue-600 rounded-xl hover:bg-blue-50 transition-colors shadow-sm text-sm font-medium flex"
      >
        <FileDown size={16} />
        Template Nilai
      </button>
    </div>
  );
}

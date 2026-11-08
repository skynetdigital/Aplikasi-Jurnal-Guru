"use client";

import { useState } from "react";
import { KopSurat } from "@/components/KopSurat";
import { getExcelSchoolHeader } from "@/lib/excel-utils";
import { 
  HeartHandshake, 
  Plus, 
  Search, 
  FileText, 
  Printer, 
  ShieldAlert, 
  PhoneCall, 
  CheckCircle2, 
  Clock, 
  AlertTriangle,
  Pencil,
  Trash2,
  Loader2,
  FileSpreadsheet
} from "lucide-react";
import * as XLSX from "xlsx";
import { createKonselingBK, updateKonselingBK, deleteKonselingBK } from "@/app/actions/bk";
import { toast } from "sonner";

interface BkClientProps {
  konselingList: any[];
  siswas: any[];
  kelases: any[];
  jurusans: any[];
  redFlagList: any[];
  pengaturan: any;
  canManageBk?: boolean;
}

export function BkClient({ konselingList, siswas, kelases = [], jurusans = [], redFlagList, pengaturan, canManageBk = false }: BkClientProps) {
  const [activeTab, setActiveTab] = useState<"jurnal" | "redflag">("jurnal");
  const [searchQuery, setSearchQuery] = useState("");
  const [filterJenis, setFilterJenis] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<any | null>(null);
  const [printSuratItem, setPrintSuratItem] = useState<any | null>(null);
  const [loading, setLoading] = useState(false);

  // Modal Filter State untuk memudahkan Guru BK mencari siswa
  const [modalKelasFilter, setModalKelasFilter] = useState("");
  const [modalJurusanFilter, setModalJurusanFilter] = useState("");
  const [modalNamaFilter, setModalNamaFilter] = useState("");

  // Form State
  const [siswaId, setSiswaId] = useState("");
  const [jenisKonseling, setJenisKonseling] = useState("Presensi/Kedisiplinan");
  const [deskripsi, setDeskripsi] = useState("");
  const [solusiTindakLanjut, setSolusiTindakLanjut] = useState("");
  const [status, setStatus] = useState("Dalam Proses");
  const [panggilanOrtu, setPanggilanOrtu] = useState(false);
  const [tanggalPanggilan, setTanggalPanggilan] = useState("");
  const [noSuratPanggilan, setNoSuratPanggilan] = useState("");

  // Filter list siswa khusus di dalam modal
  const modalFilteredSiswas = siswas.filter((s) => {
    if (modalKelasFilter && s.kelasId !== modalKelasFilter) return false;
    if (modalJurusanFilter && s.kelas?.jurusan?.kode !== modalJurusanFilter) return false;
    if (modalNamaFilter && !s.nama.toLowerCase().includes(modalNamaFilter.toLowerCase()) && !s.nisn.includes(modalNamaFilter)) return false;
    return true;
  });

  const handleOpenCreate = (prefilledSiswaId?: string) => {
    setEditingItem(null);
    setModalKelasFilter("");
    setModalJurusanFilter("");
    setModalNamaFilter("");
    setSiswaId(prefilledSiswaId || (siswas[0]?.id || ""));
    setJenisKonseling("Presensi/Kedisiplinan");
    setDeskripsi("");
    setSolusiTindakLanjut("");
    setStatus("Dalam Proses");
    setPanggilanOrtu(prefilledSiswaId ? true : false);
    setTanggalPanggilan(new Date().toISOString().slice(0, 10));
    setNoSuratPanggilan(`SP/BK/${new Date().getFullYear()}/${Math.floor(100 + Math.random() * 900)}`);
    setIsModalOpen(true);
  };

  const handleOpenEdit = (item: any) => {
    setEditingItem(item);
    setSiswaId(item.siswaId);
    setJenisKonseling(item.jenisKonseling);
    setDeskripsi(item.deskripsi);
    setSolusiTindakLanjut(item.solusiTindakLanjut || "");
    setStatus(item.status || "Dalam Proses");
    setPanggilanOrtu(Boolean(item.panggilanOrtu));
    setTanggalPanggilan(item.tanggalPanggilan ? new Date(item.tanggalPanggilan).toISOString().slice(0, 10) : "");
    setNoSuratPanggilan(item.noSuratPanggilan || "");
    setIsModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!siswaId || !deskripsi) return;

    setLoading(true);
    let res;
    if (editingItem) {
      res = await updateKonselingBK(editingItem.id, {
        jenisKonseling,
        deskripsi,
        solusiTindakLanjut,
        status,
        panggilanOrtu,
        tanggalPanggilan,
        noSuratPanggilan,
      });
    } else {
      res = await createKonselingBK({
        siswaId,
        jenisKonseling,
        deskripsi,
        solusiTindakLanjut,
        status,
        panggilanOrtu,
        tanggalPanggilan,
        noSuratPanggilan,
      });
    }
    setLoading(false);

    if (res.error) {
      toast.error(res.error);
    } else {
      setIsModalOpen(false);
      toast.success(editingItem ? "Catatan konseling diperbarui!" : "Bimbingan konseling berhasil dicatat!");
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Apakah Anda yakin ingin menghapus catatan konseling ini?")) return;
    setLoading(true);
    const res = await deleteKonselingBK(id);
    setLoading(false);
    if (res.error) toast.error(res.error);
  };

  const filteredKonseling = konselingList.filter((k) => {
    const matchQ = k.siswa?.nama.toLowerCase().includes(searchQuery.toLowerCase()) || k.siswa?.nisn.includes(searchQuery);
    const matchJenis = filterJenis ? k.jenisKonseling === filterJenis : true;
    return matchQ && matchJenis;
  });

  // Export Excel dengan Kop
  const handleExportExcel = () => {
    const schoolHeader = getExcelSchoolHeader(pengaturan, "LAPORAN REKAPITULASI BIMBINGAN KONSELING (BK)");

    const tableHeaders = [["No", "Tanggal", "NISN", "Nama Siswa", "Kelas", "Kategori", "Permasalahan", "Tindak Lanjut", "Status", "Surat SP Ortu", "No Surat SP"]];

    const rows = filteredKonseling.map((k, i) => [
      i + 1,
      new Date(k.tanggal).toLocaleDateString("id-ID"),
      k.siswa?.nisn || "-",
      k.siswa?.nama || "-",
      k.siswa?.kelas?.nama || "-",
      k.jenisKonseling,
      k.deskripsi,
      k.solusiTindakLanjut || "-",
      k.status,
      k.panggilanOrtu ? "Diterbitkan" : "Tidak",
      k.noSuratPanggilan || "-",
    ]);

    const worksheetData = [...schoolHeader, ...tableHeaders, ...rows];
    const worksheet = XLSX.utils.aoa_to_sheet(worksheetData);
    
    // Auto adjust column widths
    const maxWidths = [5, 12, 15, 25, 15, 20, 30, 30, 15, 15, 20];
    worksheet["!cols"] = maxWidths.map(w => ({ wch: w }));
    
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "Rekap Konseling BK");
    XLSX.writeFile(workbook, `Rekap_Bimbingan_Konseling_${new Date().toISOString().slice(0, 10)}.xlsx`);
  };

  const handlePrintPDF = () => {
    window.print();
  };

  // Ringkasan Hitungan Rekap
  const totalKonseling = filteredKonseling.length;
  const totalSelesai = filteredKonseling.filter((k) => k.status === "Selesai").length;
  const totalProses = filteredKonseling.filter((k) => k.status === "Dalam Proses").length;
  const totalSp = filteredKonseling.filter((k) => k.panggilanOrtu).length;

  return (
    <div className="space-y-6 animate-in fade-in duration-500 w-full min-w-0 max-w-full overflow-hidden pb-12">
      {/* Header Cetak Kop Surat Laporan Rekap BK */}
      <KopSurat pengaturan={pengaturan} />
      <div className="mt-4 text-center hidden print:block">
        <h2 className="text-base font-bold underline uppercase">LAPORAN REKAPITULASI BIMBINGAN KONSELING (BK)</h2>
      </div>

      {/* Main Header & Actions */}
      <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4 print:hidden">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <HeartHandshake className="text-blue-600 dark:text-blue-400" size={26} />
            Bimbingan Konseling (BK)
          </h1>
          <p className="text-slate-500 dark:text-slate-400 text-xs sm:text-sm mt-0.5">
            Modul pengelolaan layanan bimbingan, catatan konseling, dan penanganan presensi siswa.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 w-full lg:w-auto">
          <button
            onClick={handleExportExcel}
            className="flex-1 sm:flex-none px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-full text-xs font-bold flex items-center justify-center gap-1.5 shadow-sm active:scale-95 touch-target"
          >
            <FileSpreadsheet size={15} />
            Export Excel
          </button>

          <button
            onClick={handlePrintPDF}
            className="flex-1 sm:flex-none px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-full text-xs font-bold flex items-center justify-center gap-1.5 shadow-sm active:scale-95 touch-target"
          >
            <Printer size={15} />
            Cetak PDF
          </button>

          {canManageBk && (
            <button
              onClick={() => handleOpenCreate()}
              className="w-full sm:w-auto px-4 py-2 bg-blue-700 hover:bg-blue-800 text-white rounded-full text-xs font-bold flex items-center justify-center gap-2 active:scale-95 touch-target"
            >
              <Plus size={16} />
              Catat Konseling
            </button>
          )}
        </div>
      </div>

      {/* Grid Rekap Statistik BK (M3 2-cols on mobile) */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-4 print:hidden">
        <div className="bg-white dark:bg-slate-900 p-3.5 sm:p-5 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-sm flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-blue-50 dark:bg-blue-950 text-blue-600 dark:text-blue-400 flex items-center justify-center shrink-0">
            <HeartHandshake size={20} />
          </div>
          <div>
            <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400">Total Sesi</p>
            <h3 className="text-base sm:text-xl font-bold text-slate-900 dark:text-white">{totalKonseling}</h3>
          </div>
        </div>

        <div className="bg-white dark:bg-slate-900 p-3.5 sm:p-5 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-sm flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-emerald-50 dark:bg-emerald-950 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0">
            <CheckCircle2 size={20} />
          </div>
          <div>
            <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400">Selesai</p>
            <h3 className="text-base sm:text-xl font-bold text-emerald-600 dark:text-emerald-400">{totalSelesai}</h3>
          </div>
        </div>

        <div className="bg-white dark:bg-slate-900 p-3.5 sm:p-5 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-sm flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-amber-50 dark:bg-amber-950 text-amber-600 dark:text-amber-400 flex items-center justify-center shrink-0">
            <Clock size={20} />
          </div>
          <div>
            <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400">Proses</p>
            <h3 className="text-base sm:text-xl font-bold text-amber-600 dark:text-amber-400">{totalProses}</h3>
          </div>
        </div>

        <div className="bg-white dark:bg-slate-900 p-3.5 sm:p-5 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-sm flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-rose-50 dark:bg-rose-950 text-rose-600 dark:text-rose-400 flex items-center justify-center shrink-0">
            <PhoneCall size={20} />
          </div>
          <div>
            <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400">SP Ortu</p>
            <h3 className="text-base sm:text-xl font-bold text-rose-600 dark:text-rose-400">{totalSp}</h3>
          </div>
        </div>
      </div>

      {/* Navigation Tabs (M3 Pill Tabs) */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1 print:hidden select-none">
        <button
          onClick={() => setActiveTab("jurnal")}
          className={`px-5 py-2.5 rounded-full text-xs sm:text-sm font-bold transition-all flex items-center gap-2 shrink-0 active:scale-95 ${
            activeTab === "jurnal"
              ? "bg-blue-600 text-white shadow-md shadow-blue-500/25"
              : "bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700"
          }`}
        >
          <FileText size={16} />
          Jurnal Bimbingan Konseling
        </button>

        <button
          onClick={() => setActiveTab("redflag")}
          className={`px-5 py-2.5 rounded-full text-xs sm:text-sm font-bold transition-all flex items-center gap-2 shrink-0 active:scale-95 ${
            activeTab === "redflag"
              ? "bg-rose-600 text-white shadow-md shadow-rose-500/25"
              : "bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700"
          }`}
        >
          <ShieldAlert size={16} />
          <span>Siswa Red-Flag</span>
          {redFlagList.length > 0 && (
            <span className="bg-rose-500 text-white py-0.5 px-2 rounded-full text-[10px] font-bold shadow-xs">
              {redFlagList.length}
            </span>
          )}
        </button>
      </div>

      {/* TAB 1: JURNAL KONSELING */}
      {activeTab === "jurnal" && (
        <div className="space-y-4 print:space-y-0">
          {/* Filters */}
          <div className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-gray-100 dark:border-slate-800 shadow-sm flex flex-col sm:flex-row items-center gap-3 print:hidden">
            <div className="relative flex-1 w-full">
              <Search className="absolute left-3 top-2.5 text-gray-400" size={16} />
              <input
                type="text"
                placeholder="Cari nama siswa / NISN..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-9 pr-3 py-2 bg-gray-50 dark:bg-slate-800 border border-gray-200 dark:border-slate-700 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20"
              />
            </div>

            <select
              value={filterJenis}
              onChange={(e) => setFilterJenis(e.target.value)}
              className="w-full sm:w-64 px-3 py-2 bg-gray-50 dark:bg-slate-800 border border-gray-200 dark:border-slate-700 rounded-xl text-sm font-medium focus:outline-none focus:ring-2 focus:ring-blue-500/20"
            >
              <option value="">Semua Jenis Konseling</option>
              <option value="Presensi/Kedisiplinan">Presensi / Kedisiplinan</option>
              <option value="Masalah Belajar">Masalah Belajar</option>
              <option value="Pribadi/Perilaku">Pribadi / Perilaku</option>
              <option value="Sosial">Sosial / Pergaulan</option>
              <option value="Karir">Karir & Lanjutan Studi</option>
            </select>
          </div>

          {/* Mobile Card View (sm:hidden) */}
          <div className="sm:hidden space-y-3 print:hidden">
            {filteredKonseling.length === 0 ? (
              <div className="p-8 text-center text-slate-400 text-xs bg-white dark:bg-slate-900 rounded-[24px] border border-slate-200/80 dark:border-slate-800">
                Belum ada catatan bimbingan konseling.
              </div>
            ) : (
              filteredKonseling.map((item) => (
                <div key={item.id} className="p-3.5 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 space-y-2.5 shadow-sm">
                  <div className="flex items-center justify-between gap-2">
                    <span className="px-2.5 py-0.5 bg-blue-50 dark:bg-blue-950/40 text-blue-700 dark:text-blue-300 text-xs font-semibold rounded-full">
                      {item.jenisKonseling}
                    </span>
                    <span className="text-[11px] text-slate-500 dark:text-slate-400">
                      {new Date(item.tanggal).toLocaleDateString("id-ID", { day: "numeric", month: "short", year: "numeric" })}
                    </span>
                  </div>
                  <div>
                    <h4 className="font-bold text-sm text-slate-900 dark:text-white">{item.siswa?.nama}</h4>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      {item.siswa?.nisn} • {item.siswa?.kelas?.nama || "-"}
                    </p>
                  </div>
                  <p className="text-xs text-slate-700 dark:text-slate-300 line-clamp-2">
                    <span className="font-semibold text-slate-800 dark:text-slate-200">Masalah: </span>
                    {item.deskripsi}
                  </p>
                  {item.solusiTindakLanjut && (
                    <p className="text-xs text-slate-600 dark:text-slate-400 line-clamp-2">
                      <span className="font-semibold text-slate-800 dark:text-slate-200">Solusi: </span>
                      {item.solusiTindakLanjut}
                    </p>
                  )}
                  <div className="flex items-center justify-between pt-2 border-t border-slate-100 dark:border-slate-800">
                    <span className={`px-2.5 py-0.5 rounded-full text-xs font-bold ${
                      item.status === "Selesai" ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300" : "bg-amber-100 text-amber-700 dark:bg-amber-950/40 dark:text-amber-300"
                    }`}>
                      {item.status}
                    </span>
                    <div className="flex items-center gap-1.5">
                      {item.panggilanOrtu && (
                        <button
                          onClick={() => setPrintSuratItem(item)}
                          className="px-2.5 py-1 bg-rose-50 text-rose-700 dark:bg-rose-950/40 dark:text-rose-300 border border-rose-200 dark:border-rose-900/50 rounded-full text-xs font-bold flex items-center gap-1 active:scale-95"
                        >
                          <Printer size={12} /> SP
                        </button>
                      )}
                      {canManageBk && (
                        <>
                          <button
                            onClick={() => handleOpenEdit(item)}
                            className="p-1.5 text-slate-400 hover:text-blue-600 rounded-full active:scale-95"
                            aria-label="Edit"
                          >
                            <Pencil size={15} />
                          </button>
                          <button
                            onClick={() => handleDelete(item.id)}
                            disabled={loading}
                            className="p-1.5 text-slate-400 hover:text-rose-600 rounded-full active:scale-95"
                            aria-label="Hapus"
                          >
                            <Trash2 size={15} />
                          </button>
                        </>
                      )}
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>

          {/* Table Jurnal Konseling (hidden sm:block) */}
          <div className="hidden sm:block bg-white dark:bg-slate-900 rounded-[28px] border border-slate-200/80 dark:border-slate-800 shadow-sm overflow-hidden print:border-none print:shadow-none print:bg-transparent print:overflow-visible print:rounded-none">
            <div className="overflow-x-auto print:overflow-visible">
              <table className="w-full text-left text-sm text-slate-600 dark:text-slate-300 print:border-collapse print:border print:border-black">
                <thead className="bg-slate-50 dark:bg-slate-800/60 text-slate-700 dark:text-slate-200 text-xs uppercase font-semibold print:bg-transparent print:!text-black">
                  <tr>
                    <th className="px-5 py-3.5 w-12 text-center print:border print:border-black">No</th>
                    <th className="px-5 py-3.5 print:border print:border-black">Tanggal</th>
                    <th className="px-5 py-3.5 print:border print:border-black">Siswa</th>
                    <th className="px-5 py-3.5 print:border print:border-black">Jenis Konseling</th>
                    <th className="px-5 py-3.5 print:border print:border-black">Uraian Permasalahan</th>
                    <th className="px-5 py-3.5 print:border print:border-black">Solusi / Tindak Lanjut</th>
                    <th className="px-5 py-3.5 text-center print:border print:border-black">Status</th>
                    <th className="px-5 py-3.5 text-center print:border print:border-black">Surat SP</th>
                    <th className="px-5 py-3.5 text-center print:hidden">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800 print:divide-black">
                  {filteredKonseling.length === 0 ? (
                    <tr>
                      <td colSpan={9} className="px-6 py-12 text-center text-slate-400 print:py-4 print:border print:border-black print:!text-black">
                        Belum ada catatan bimbingan konseling.
                      </td>
                    </tr>
                  ) : (
                    filteredKonseling.map((item, index) => (
                      <tr key={item.id} className="group hover:bg-slate-50/50 dark:hover:bg-slate-800/50 transition-colors print:border-b print:border-black">
                        <td className="px-5 py-3.5 text-center font-medium print:!text-black print:border print:border-black">
                          {index + 1}
                        </td>
                        <td className="px-5 py-3.5 whitespace-nowrap text-xs font-medium text-slate-500 print:!text-black print:border print:border-black">
                          {new Date(item.tanggal).toLocaleDateString("id-ID", { day: "numeric", month: "short", year: "numeric" })}
                        </td>
                        <td className="px-5 py-3.5 print:border print:border-black">
                          <p className="font-bold text-slate-900 dark:text-white print:!text-black">{item.siswa?.nama}</p>
                          <p className="text-xs text-slate-500 print:!text-black">{item.siswa?.nisn} • {item.siswa?.kelas?.nama || "-"}</p>
                        </td>
                        <td className="px-5 py-3.5 print:border print:border-black">
                          <span className="px-2.5 py-1 bg-blue-50 dark:bg-blue-950 text-blue-700 dark:text-blue-300 text-xs font-semibold rounded-lg print:bg-transparent print:p-0 print:!text-black">
                            {item.jenisKonseling}
                          </span>
                        </td>
                        <td className="px-5 py-3.5 text-xs text-slate-700 dark:text-slate-300 max-w-xs truncate print:!text-black print:whitespace-normal print:border print:border-black">
                          {item.deskripsi}
                        </td>
                        <td className="px-5 py-3.5 text-xs text-slate-600 dark:text-slate-400 max-w-xs truncate print:!text-black print:whitespace-normal print:border print:border-black">
                          {item.solusiTindakLanjut || "-"}
                        </td>
                        <td className="px-5 py-3.5 text-center print:border print:border-black">
                          <span className={`px-2.5 py-1 rounded-full text-xs font-bold print:bg-transparent print:p-0 print:!text-black ${
                            item.status === "Selesai"
                              ? "bg-emerald-100 text-emerald-700"
                              : "bg-amber-100 text-amber-700"
                          }`}>
                            {item.status}
                          </span>
                        </td>
                        <td className="px-5 py-3.5 text-center print:border print:border-black">
                          <div className="print:hidden">
                            {item.panggilanOrtu ? (
                              <button
                                onClick={() => setPrintSuratItem(item)}
                                className="px-2.5 py-1 bg-rose-50 text-rose-700 border border-rose-200 rounded-lg text-xs font-semibold hover:bg-rose-100 transition-colors flex items-center gap-1 mx-auto"
                              >
                                <Printer size={13} />
                                Cetak SP
                              </button>
                            ) : (
                              <span className="text-xs text-slate-400">-</span>
                            )}
                          </div>
                          <div className="hidden print:block font-bold">
                            {item.panggilanOrtu ? "Ya" : "-"}
                          </div>
                        </td>
                        <td className="px-5 py-3.5 text-center print:hidden">
                          <div className="flex items-center justify-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                            {canManageBk && (
                              <>
                                <button
                                  onClick={() => handleOpenEdit(item)}
                                  className="p-1.5 text-slate-400 hover:text-blue-600 rounded-lg hover:bg-blue-50 transition-colors"
                                  title="Edit Catatan"
                                  aria-label="Edit Catatan"
                                >
                                  <Pencil size={15} />
                                </button>
                                <button
                                  onClick={() => handleDelete(item.id)}
                                  disabled={loading}
                                  className="p-1.5 text-slate-400 hover:text-rose-600 rounded-lg hover:bg-rose-50 transition-colors"
                                  title="Hapus Catatan"
                                  aria-label="Hapus Catatan"
                                >
                                  <Trash2 size={15} />
                                </button>
                              </>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: PETA SISWA RED-FLAG PRESENSI */}
      {activeTab === "redflag" && (
        <div className="bg-white dark:bg-slate-900 rounded-[28px] border border-slate-200/80 dark:border-slate-800 shadow-sm p-4 sm:p-6 space-y-4 print:border-none print:shadow-none print:p-0 print:bg-transparent print:rounded-none">
          <div className="flex items-center gap-3 border-b border-slate-100 dark:border-slate-800 pb-3 print:hidden">
            <div className="p-2.5 bg-rose-600 text-white rounded-xl">
              <ShieldAlert size={20} />
            </div>
            <div>
              <h3 className="font-bold text-slate-900 dark:text-white text-sm sm:text-base">Peta Siswa Red-Flag Ketidakhadiran</h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">Daftar otomatis siswa berisiko tinggi untuk tindakan pemanggilan BK / Ortu.</p>
            </div>
          </div>

          {/* Mobile Card View (sm:hidden) */}
          <div className="sm:hidden space-y-3 print:hidden">
            {redFlagList.length === 0 ? (
              <div className="p-8 text-center text-slate-400 text-xs">
                Tidak ada siswa dalam kategori Red-Flag 🎉
              </div>
            ) : (
              redFlagList.map((item, idx) => (
                <div key={item.siswa.id} className="p-3.5 bg-rose-50/40 dark:bg-rose-950/20 rounded-2xl border border-rose-200/60 dark:border-rose-900/40 space-y-2.5">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className="w-6 h-6 rounded-full bg-rose-100 text-rose-700 dark:bg-rose-900/60 dark:text-rose-200 text-xs font-bold flex items-center justify-center">
                        {idx + 1}
                      </span>
                      <div>
                        <div className="font-bold text-sm text-slate-900 dark:text-white">{item.siswa.nama}</div>
                        <div className="text-[11px] text-slate-500 dark:text-slate-400">
                          {item.siswa.nisn} • {item.siswa.kelas?.nama || "-"}
                        </div>
                      </div>
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-2 text-center text-xs">
                    <div className="bg-white dark:bg-slate-900 p-2 rounded-xl border border-rose-100 dark:border-rose-900/30">
                      <div className="text-[10px] text-rose-500">Alpa</div>
                      <div className="font-bold text-rose-600 text-sm">{item.alpa} Hari</div>
                    </div>
                    <div className="bg-white dark:bg-slate-900 p-2 rounded-xl border border-amber-100 dark:border-amber-900/30">
                      <div className="text-[10px] text-amber-500">Sakit / Izin</div>
                      <div className="font-bold text-amber-600 text-sm">{item.sakitIzin} Hari</div>
                    </div>
                  </div>
                  <div className="pt-1">
                    <button
                      onClick={() => handleOpenCreate(item.siswa.id)}
                      className="w-full py-2.5 bg-rose-600 hover:bg-rose-700 text-white rounded-full text-xs font-bold flex items-center justify-center gap-1.5 shadow-sm active:scale-95 touch-target"
                    >
                      <PhoneCall size={13} />
                      Terbitkan Surat SP / BK
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>

          {/* Desktop Table View (hidden sm:block) */}
          <div className="hidden sm:block print:block overflow-x-auto print:overflow-visible">
            <table className="w-full text-left text-sm text-slate-600 dark:text-slate-300 print:border-collapse print:border print:border-black">
              <thead className="bg-rose-50 dark:bg-rose-950/40 text-rose-900 dark:text-rose-200 text-xs uppercase font-semibold print:bg-transparent print:!text-black">
                <tr>
                  <th className="px-5 py-3 print:border print:border-black">No</th>
                  <th className="px-5 py-3 print:border print:border-black">NISN</th>
                  <th className="px-5 py-3 print:border print:border-black">Nama Siswa</th>
                  <th className="px-5 py-3 print:border print:border-black">Kelas</th>
                  <th className="px-5 py-3 text-center print:border print:border-black">Akumulasi Alpa</th>
                  <th className="px-5 py-3 text-center print:border print:border-black">Akumulasi Sakit / Izin</th>
                  <th className="px-5 py-3 text-center print:hidden">Tindakan BK</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800 print:divide-black">
                {redFlagList.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="px-6 py-8 text-center text-slate-400 print:py-4 print:!text-black print:border print:border-black">
                      Tidak ada siswa dalam kategori Red-Flag 🎉
                    </td>
                  </tr>
                ) : (
                  redFlagList.map((item, idx) => (
                    <tr key={item.siswa.id} className="hover:bg-rose-50/20 transition-colors print:border-b print:border-black">
                      <td className="px-5 py-3 font-medium text-slate-900 dark:text-white print:!text-black print:border print:border-black">{idx + 1}</td>
                      <td className="px-5 py-3 print:!text-black print:border print:border-black">{item.siswa.nisn}</td>
                      <td className="px-5 py-3 font-bold text-slate-900 dark:text-white print:!text-black print:border print:border-black">{item.siswa.nama}</td>
                      <td className="px-5 py-3 print:!text-black print:border print:border-black">{item.siswa.kelas?.nama || "-"}</td>
                      <td className="px-5 py-3 text-center font-bold text-rose-600 print:!text-black print:border print:border-black">{item.alpa} Hari</td>
                      <td className="px-5 py-3 text-center font-bold text-amber-600 print:!text-black print:border print:border-black">{item.sakitIzin} Hari</td>
                      <td className="px-5 py-3 text-center print:hidden">
                        <button
                          onClick={() => handleOpenCreate(item.siswa.id)}
                          className="px-3 py-1 bg-rose-600 text-white rounded-lg text-xs font-semibold hover:bg-rose-700 transition-colors inline-flex items-center gap-1.5 shadow-xs"
                        >
                          <PhoneCall size={13} />
                          Terbitkan Surat SP / BK
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Modal Form Tambah / Edit Catatan Konseling */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 rounded-2xl p-6 max-w-lg w-full shadow-2xl space-y-4">
            <h3 className="text-lg font-bold text-gray-900 dark:text-white">
              {editingItem ? "Edit Catatan Konseling" : "Catat Bimbingan Konseling Baru"}
            </h3>

            <form onSubmit={handleSubmit} className="space-y-3">
              <div className="space-y-2 p-3 bg-gray-50 dark:bg-slate-800/60 rounded-xl border border-gray-200 dark:border-slate-700">
                <label className="block text-xs font-bold text-gray-800 dark:text-slate-200">Pencarian & Filter Siswa</label>
                
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  <div>
                    <label className="block text-[11px] font-semibold text-gray-500 mb-0.5">Filter Jurusan</label>
                    <select
                      value={modalJurusanFilter}
                      onChange={(e) => setModalJurusanFilter(e.target.value)}
                      className="w-full px-2.5 py-1.5 bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-700 rounded-lg text-xs"
                    >
                      <option value="">Semua Jurusan</option>
                      {jurusans.map((j) => (
                        <option key={j.id} value={j.kode}>{j.nama} ({j.kode})</option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-[11px] font-semibold text-gray-500 mb-0.5">Filter Kelas</label>
                    <select
                      value={modalKelasFilter}
                      onChange={(e) => setModalKelasFilter(e.target.value)}
                      className="w-full px-2.5 py-1.5 bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-700 rounded-lg text-xs"
                    >
                      <option value="">Semua Kelas</option>
                      {kelases.map((k) => (
                        <option key={k.id} value={k.id}>{k.nama}</option>
                      ))}
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] font-semibold text-gray-500 mb-0.5">Cari Nama / NISN Siswa</label>
                  <input
                    type="text"
                    placeholder="Ketik nama atau NISN siswa..."
                    value={modalNamaFilter}
                    onChange={(e) => setModalNamaFilter(e.target.value)}
                    className="w-full px-2.5 py-1.5 bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-700 rounded-lg text-xs"
                  />
                </div>

                <div className="pt-1">
                  <label className="block text-xs font-semibold text-gray-700 dark:text-slate-300 mb-1">
                    Hasil Pilih Siswa ({modalFilteredSiswas.length} Siswa Ditemukan)
                  </label>
                  <select
                    value={siswaId}
                    onChange={(e) => setSiswaId(e.target.value)}
                    className="w-full px-3 py-2 bg-white dark:bg-slate-900 border border-blue-300 dark:border-blue-700 rounded-xl text-sm font-bold text-blue-900 dark:text-blue-200 focus:ring-2 focus:ring-blue-500/20"
                  >
                    {modalFilteredSiswas.length === 0 ? (
                      <option value="">-- Tidak ada siswa yang sesuai filter --</option>
                    ) : (
                      modalFilteredSiswas.map((s) => (
                        <option key={s.id} value={s.id}>
                          {s.nama} ({s.nisn}) - {s.kelas?.nama || "-"}
                        </option>
                      ))
                    )}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-700 dark:text-slate-300 mb-1">Jenis Bimbingan Konseling</label>
                <select
                  value={jenisKonseling}
                  onChange={(e) => setJenisKonseling(e.target.value)}
                  className="w-full px-3.5 py-2 bg-gray-50 dark:bg-slate-800 border border-gray-200 dark:border-slate-700 rounded-xl text-sm font-semibold"
                >
                  <option value="Presensi/Kedisiplinan">Presensi / Kedisiplinan</option>
                  <option value="Masalah Belajar">Masalah Belajar</option>
                  <option value="Pribadi/Perilaku">Pribadi / Perilaku</option>
                  <option value="Sosial">Sosial / Pergaulan</option>
                  <option value="Karir">Karir & Lanjutan Studi</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-700 dark:text-slate-300 mb-1">Deskripsi Uraian Permasalahan</label>
                <textarea
                  rows={3}
                  required
                  value={deskripsi}
                  onChange={(e) => setDeskripsi(e.target.value)}
                  placeholder="Ceritakan gambaran konseling / kendala siswa..."
                  className="w-full px-3.5 py-2 bg-gray-50 dark:bg-slate-800 border border-gray-200 dark:border-slate-700 rounded-xl text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-700 dark:text-slate-300 mb-1">Solusi & Rencana Tindak Lanjut</label>
                <textarea
                  rows={2}
                  value={solusiTindakLanjut}
                  onChange={(e) => setSolusiTindakLanjut(e.target.value)}
                  placeholder="Kesepakatan / rekomendasi tindak lanjut..."
                  className="w-full px-3.5 py-2 bg-gray-50 dark:bg-slate-800 border border-gray-200 dark:border-slate-700 rounded-xl text-sm"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-gray-700 dark:text-slate-300 mb-1">Status Konseling</label>
                  <select
                    value={status}
                    onChange={(e) => setStatus(e.target.value)}
                    className="w-full px-3.5 py-2 bg-gray-50 dark:bg-slate-800 border border-gray-200 dark:border-slate-700 rounded-xl text-sm font-semibold"
                  >
                    <option value="Dalam Proses">Dalam Proses</option>
                    <option value="Selesai">Selesai</option>
                  </select>
                </div>

                <div className="flex items-center pt-5">
                  <label className="inline-flex items-center gap-2 cursor-pointer text-xs font-semibold text-gray-800 dark:text-slate-200">
                    <input
                      type="checkbox"
                      checked={panggilanOrtu}
                      onChange={(e) => setPanggilanOrtu(e.target.checked)}
                      className="w-4 h-4 rounded text-blue-600"
                    />
                    Terbitkan Surat Panggilan Ortu (SP)
                  </label>
                </div>
              </div>

              {panggilanOrtu && (
                <div className="p-3 bg-rose-50 dark:bg-rose-950/40 rounded-xl border border-rose-200 dark:border-rose-900/50 space-y-3">
                  <div>
                    <label className="block text-xs font-semibold text-rose-900 dark:text-rose-300 mb-1">Nomor Surat Panggilan (SP)</label>
                    <input
                      type="text"
                      value={noSuratPanggilan}
                      onChange={(e) => setNoSuratPanggilan(e.target.value)}
                      className="w-full px-3 py-1.5 bg-white dark:bg-slate-900 border border-rose-200 rounded-lg text-xs"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-rose-900 dark:text-rose-300 mb-1">Tanggal Rencana Pemanggilan</label>
                    <input
                      type="date"
                      value={tanggalPanggilan}
                      onChange={(e) => setTanggalPanggilan(e.target.value)}
                      className="w-full px-3 py-1.5 bg-white dark:bg-slate-900 border border-rose-200 rounded-lg text-xs"
                    />
                  </div>
                </div>
              )}

              <div className="pt-3 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 bg-gray-100 dark:bg-slate-800 text-gray-700 dark:text-slate-300 rounded-xl text-sm font-medium"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={loading}
                  className="px-4 py-2 bg-blue-600 text-white rounded-xl text-sm font-medium hover:bg-blue-700 transition-colors flex items-center gap-2 disabled:opacity-50"
                >
                  {loading && <Loader2 size={16} className="animate-spin" />}
                  Simpan Catatan
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

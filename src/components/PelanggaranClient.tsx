"use client";

import { useState } from "react";
import { useSession } from "next-auth/react";
import { 
  AlertOctagon, 
  Plus, 
  Search, 
  FileSpreadsheet, 
  Printer, 
  Pencil, 
  Trash2, 
  ShieldAlert, 
  CheckCircle2, 
  Clock, 
  User, 
  Loader2,
  FileText,
  Filter
} from "lucide-react";
import * as XLSX from "xlsx";
import { KopSurat } from "@/components/KopSurat";
import { getExcelSchoolHeader } from "@/lib/excel-utils";
import { createPelanggaran, updatePelanggaran, deletePelanggaran } from "@/app/actions/pelanggaran";
import { toast } from "sonner";

interface PelanggaranClientProps {
  pelanggaranList: any[];
  siswas: any[];
  kelases: any[];
  gurus: any[];
  pengaturan: any;
  userRole: string;
  currentGuruId?: string;
  canManagePelanggaran?: boolean;
}

export function PelanggaranClient({
  pelanggaranList,
  siswas,
  kelases,
  gurus,
  pengaturan,
  userRole,
  currentGuruId,
  canManagePelanggaran = false,
}: PelanggaranClientProps) {
  const { data: session } = useSession();
  const isFullAccess = canManagePelanggaran;

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<any | null>(null);
  const [loading, setLoading] = useState(false);

  // Filters
  const [searchQuery, setSearchQuery] = useState("");
  const [filterKelasId, setFilterKelasId] = useState("");
  const [filterKategori, setFilterKategori] = useState("");

  // Form State Lapor Pelanggaran
  const [selectedSiswaId, setSelectedSiswaId] = useState("");
  const [kategori, setKategori] = useState("Kedisiplinan & Waktu");
  const [namaPelanggaran, setNamaPelanggaran] = useState("");
  const [poin, setPoin] = useState(5);
  const [keterangan, setKeterangan] = useState("");
  const [tindakLanjut, setTindakLanjut] = useState("");
  const [status, setStatus] = useState("Dilaporkan");

  // Filter Siswa Modal Input
  const [searchSiswaModal, setSearchSiswaModal] = useState("");
  const [kelasModal, setKelasModal] = useState("");

  const filteredSiswasModal = siswas.filter((s) => {
    if (kelasModal && s.kelasId !== kelasModal) return false;
    if (searchSiswaModal && !s.nama.toLowerCase().includes(searchSiswaModal.toLowerCase()) && !s.nisn.includes(searchSiswaModal)) return false;
    return true;
  });

  const filteredPelanggaran = pelanggaranList.filter((p) => {
    const matchQ = p.siswa?.nama.toLowerCase().includes(searchQuery.toLowerCase()) || p.siswa?.nisn.includes(searchQuery);
    const matchKelas = filterKelasId ? p.siswa?.kelasId === filterKelasId : true;
    const matchKategori = filterKategori ? p.kategori === filterKategori : true;
    return matchQ && matchKelas && matchKategori;
  });

  const handleOpenCreate = () => {
    setEditingItem(null);
    setSelectedSiswaId(siswas[0]?.id || "");
    setKategori("Kedisiplinan & Waktu");
    setNamaPelanggaran("");
    setPoin(5);
    setKeterangan("");
    setTindakLanjut("");
    setStatus("Dilaporkan");
    setIsModalOpen(true);
  };

  const handleOpenEdit = (item: any) => {
    setEditingItem(item);
    setSelectedSiswaId(item.siswaId);
    setKategori(item.kategori);
    setNamaPelanggaran(item.namaPelanggaran);
    setPoin(item.poin);
    setKeterangan(item.keterangan || "");
    setTindakLanjut(item.tindakLanjut || "");
    setStatus(item.status || "Dilaporkan");
    setIsModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedSiswaId || !namaPelanggaran) {
      toast.warning("Harap pilih siswa dan isi nama/deskripsi pelanggaran!");
      return;
    }

    setLoading(true);
    let res;
    if (editingItem) {
      res = await updatePelanggaran(editingItem.id, {
        kategori,
        namaPelanggaran,
        poin,
        keterangan,
        tindakLanjut,
        status,
      });
    } else {
      res = await createPelanggaran({
        siswaId: selectedSiswaId,
        kategori,
        namaPelanggaran,
        poin,
        keterangan,
        pelaporId: currentGuruId,
      });
    }
    setLoading(false);

    if (res.error) {
      toast.error(res.error);
    } else {
      setIsModalOpen(false);
      toast.success(editingItem ? "Catatan pelanggaran diperbarui!" : "Laporan pelanggaran siswa berhasil disimpan!");
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Hapus catatan pelanggaran siswa ini?")) return;
    setLoading(true);
    const res = await deletePelanggaran(id);
    setLoading(false);
    if (res.error) toast.error(res.error);
  };

  // Export Excel dengan Header Info Sekolah Kop Surat
  const handleExportExcel = () => {
    const schoolHeader = getExcelSchoolHeader(pengaturan, "LAPORAN REKAPITULASI CATATAN PELANGGARAN SISWA");

    const tableHeaders = [["No", "Tanggal", "NISN", "Nama Siswa", "Kelas", "Kategori Pelanggaran", "Deskripsi Pelanggaran", "Poin", "Guru Pelapor", "Tindak Lanjut BK/Kesiswaan", "Status"]];

    const rows = filteredPelanggaran.map((p, i) => [
      i + 1,
      new Date(p.tanggal).toLocaleDateString("id-ID"),
      p.siswa?.nisn || "-",
      p.siswa?.nama || "-",
      p.siswa?.kelas?.nama || "-",
      p.kategori,
      p.namaPelanggaran,
      p.poin,
      p.pelapor?.nama || "Guru/Staff",
      p.tindakLanjut || "-",
      p.status,
    ]);

    const worksheetData = [...schoolHeader, ...tableHeaders, ...rows];
    const worksheet = XLSX.utils.aoa_to_sheet(worksheetData);
    
    // Auto adjust column widths
    const maxWidths = [5, 12, 15, 25, 15, 20, 30, 10, 20, 20, 15];
    worksheet["!cols"] = maxWidths.map(w => ({ wch: w }));
    
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "Pelanggaran Siswa");
    XLSX.writeFile(workbook, `Rekap_Pelanggaran_Siswa_${new Date().toISOString().slice(0, 10)}.xlsx`);
  };

  const handlePrintPDF = () => {
    window.print();
  };

  // Ringkasan Poin Pelanggaran Total
  const totalPelanggaran = filteredPelanggaran.length;
  const totalPoinAkumulasi = filteredPelanggaran.reduce((sum, item) => sum + item.poin, 0);

  return (
    <div className="space-y-6 animate-in fade-in duration-500 w-full min-w-0 max-w-full overflow-hidden pb-12">
      {/* Printable Header Info Sekolah Kop Surat */}
      <KopSurat pengaturan={pengaturan} />
      <div className="mt-4 text-center hidden print:block">
        <h2 className="text-base font-bold underline uppercase">LAPORAN REKAPITULASI CATATAN PELANGGARAN SISWA</h2>
      </div>

      {/* Header Page */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 print:hidden">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <AlertOctagon className="text-rose-600 dark:text-rose-400" size={26} />
            Catatan Pelanggaran Siswa
          </h1>
          <p className="text-slate-500 dark:text-slate-400 text-xs sm:text-sm mt-0.5">
            {isFullAccess 
              ? "Rekapitulasi poin pelanggaran, pembinaan BK & Waka Kesiswaan." 
              : "Form pelaporan pelanggaran tata tertib dan kedisiplinan siswa."}
          </p>
        </div>

        <div className="flex items-center gap-2 w-full sm:w-auto">
          {isFullAccess && (
            <>
              <button
                onClick={handleExportExcel}
                className="flex-1 sm:flex-none px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-full text-xs font-bold flex items-center justify-center gap-1.5 shadow-sm active:scale-95 touch-target"
              >
                <FileSpreadsheet size={15} />
                Excel
              </button>
              <button
                onClick={handlePrintPDF}
                className="flex-1 sm:flex-none px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-full text-xs font-bold flex items-center justify-center gap-1.5 shadow-sm active:scale-95 touch-target"
              >
                <Printer size={15} />
                PDF
              </button>
            </>
          )}

          <button
            onClick={handleOpenCreate}
            className="w-full sm:w-auto px-4 py-2 bg-rose-600 hover:bg-rose-700 text-white rounded-full text-xs font-bold flex items-center justify-center gap-2 shadow-sm active:scale-95 touch-target"
          >
            <Plus size={16} />
            Laporkan
          </button>
        </div>
      </div>

      {/* Summary Cards for Full Access (Guru BK & Waka Kesiswaan) */}
      {isFullAccess && (
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4 print:hidden">
          <div className="bg-white dark:bg-slate-900 p-3.5 sm:p-5 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-sm flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-rose-50 dark:bg-rose-950 text-rose-600 dark:text-rose-400 flex items-center justify-center font-bold text-base shrink-0">
              {totalPelanggaran}
            </div>
            <div>
              <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400">Total Pelanggaran</p>
              <h3 className="text-base sm:text-xl font-bold text-slate-900 dark:text-white">Dilaporkan</h3>
            </div>
          </div>

          <div className="bg-white dark:bg-slate-900 p-3.5 sm:p-5 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-sm flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-amber-50 dark:bg-amber-950 text-amber-600 dark:text-amber-400 flex items-center justify-center font-bold text-base shrink-0">
              {totalPoinAkumulasi}
            </div>
            <div>
              <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400">Akumulasi Poin</p>
              <h3 className="text-base sm:text-xl font-bold text-amber-600 dark:text-amber-400">Total Poin Masuk</h3>
            </div>
          </div>

          <div className="bg-white dark:bg-slate-900 p-3.5 sm:p-5 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-sm flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-blue-50 dark:bg-blue-950 text-blue-600 dark:text-blue-400 flex items-center justify-center shrink-0">
              <ShieldAlert size={20} />
            </div>
            <div>
              <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400">Pembinaan BK</p>
              <h3 className="text-base sm:text-xl font-bold text-blue-600 dark:text-blue-400">
                {filteredPelanggaran.filter((p) => p.status === "Dalam Pembinaan").length} Siswa
              </h3>
            </div>
          </div>
        </div>
      )}

      {/* Filter Panel */}
      <div className="bg-white dark:bg-slate-900 p-4 rounded-[24px] border border-slate-200/80 dark:border-slate-800 shadow-sm grid grid-cols-1 sm:grid-cols-3 gap-3 print:hidden">
        <div>
          <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">Cari Siswa / NISN</label>
          <div className="relative">
            <Search className="absolute left-3.5 top-3 text-slate-400" size={16} />
            <input
              type="text"
              placeholder="Ketik nama atau NISN..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-3.5 py-2.5 bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 rounded-2xl text-xs sm:text-sm"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">Filter Kelas</label>
          <select
            value={filterKelasId}
            onChange={(e) => setFilterKelasId(e.target.value)}
            className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 rounded-2xl text-xs sm:text-sm font-medium"
          >
            <option value="">Semua Kelas</option>
            {kelases.map((k) => (
              <option key={k.id} value={k.id}>{k.nama}</option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">Kategori Pelanggaran</label>
          <select
            value={filterKategori}
            onChange={(e) => setFilterKategori(e.target.value)}
            className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 rounded-2xl text-xs sm:text-sm font-medium"
          >
            <option value="">Semua Kategori</option>
            <option value="Kedisiplinan & Waktu">Kedisiplinan & Waktu</option>
            <option value="Seragam & Kerapian">Seragam & Kerapian</option>
            <option value="Sikap & Perilaku">Sikap & Perilaku</option>
            <option value="Pelanggaran Berat">Pelanggaran Berat</option>
          </select>
        </div>
      </div>

      {/* Tabel Pelanggaran Siswa */}
      <div className="bg-white dark:bg-slate-900 rounded-[28px] border border-slate-200/80 dark:border-slate-800 shadow-sm p-4 sm:p-6 space-y-4 print:shadow-none print:border-none print:p-0 print:bg-transparent print:rounded-none">
        {/* Mobile Card View (sm:hidden) */}
        <div className="sm:hidden space-y-3 print:hidden">
          {filteredPelanggaran.length === 0 ? (
            <div className="p-8 text-center text-slate-400 text-xs">
              Belum ada catatan pelanggaran siswa yang dilaporkan.
            </div>
          ) : (
            filteredPelanggaran.map((p) => (
              <div key={p.id} className="p-3.5 bg-slate-50/70 dark:bg-slate-800/40 rounded-2xl border border-slate-200/70 dark:border-slate-800 space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="px-2.5 py-0.5 bg-slate-200 dark:bg-slate-700 text-slate-800 dark:text-slate-200 text-xs font-semibold rounded-full">
                    {p.kategori}
                  </span>
                  <span className="px-2.5 py-0.5 bg-rose-100 text-rose-700 dark:bg-rose-950/60 dark:text-rose-200 font-bold text-xs rounded-full">
                    +{p.poin} Poin
                  </span>
                </div>
                <div>
                  <h4 className="font-bold text-sm text-slate-900 dark:text-white">{p.siswa?.nama}</h4>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    {p.siswa?.kelas?.nama || "-"} • NISN: {p.siswa?.nisn || "-"}
                  </p>
                </div>
                <div className="text-xs text-slate-700 dark:text-slate-300">
                  <div className="font-semibold text-slate-900 dark:text-slate-100">{p.namaPelanggaran}</div>
                  {p.keterangan && <div className="text-slate-500 italic mt-0.5">{p.keterangan}</div>}
                </div>
                <div className="flex items-center justify-between pt-2 border-t border-slate-200/50 dark:border-slate-800">
                  <span className={`px-2.5 py-0.5 rounded-full text-xs font-bold ${
                    p.status === "Selesai / Tuntas" ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300" : p.status === "Dalam Pembinaan" ? "bg-amber-100 text-amber-700 dark:bg-amber-950/40 dark:text-amber-300" : "bg-rose-100 text-rose-700 dark:bg-rose-950/40 dark:text-rose-300"
                  }`}>
                    {p.status}
                  </span>
                  {isFullAccess && (
                    <div className="flex items-center gap-1">
                      <button
                        onClick={() => handleOpenEdit(p)}
                        className="p-2 text-slate-400 hover:text-blue-600 rounded-full active:scale-95"
                        aria-label="Edit"
                      >
                        <Pencil size={15} />
                      </button>
                      <button
                        onClick={() => handleDelete(p.id)}
                        className="p-2 text-slate-400 hover:text-rose-600 rounded-full active:scale-95"
                        aria-label="Hapus"
                      >
                        <Trash2 size={15} />
                      </button>
                    </div>
                  )}
                </div>
              </div>
            ))
          )}
        </div>

        {/* Desktop Table View (hidden sm:block) */}
        <div className="hidden sm:block print:block overflow-x-auto print:overflow-visible">
          <table className="w-full text-left text-sm text-slate-600 dark:text-slate-300 print:!text-black print:border-collapse print:border print:border-black">
            <thead className="bg-slate-50 dark:bg-slate-800/60 text-slate-700 dark:text-slate-200 text-xs uppercase font-semibold print:bg-transparent print:!text-black">
              <tr>
                <th className="px-4 py-3.5 print:border print:border-black">Tanggal</th>
                <th className="px-4 py-3.5 print:border print:border-black">NISN & Nama Siswa</th>
                <th className="px-4 py-3.5 print:border print:border-black">Kelas</th>
                <th className="px-4 py-3.5 print:border print:border-black">Kategori</th>
                <th className="px-4 py-3.5 print:border print:border-black">Nama Pelanggaran</th>
                <th className="px-4 py-3.5 text-center print:border print:border-black">Poin</th>
                <th className="px-4 py-3.5 print:border print:border-black">Pelapor</th>
                <th className="px-4 py-3.5 print:border print:border-black">Tindak Lanjut BK</th>
                <th className="px-4 py-3.5 text-center print:border print:border-black">Status</th>
                {isFullAccess && <th className="px-4 py-3.5 text-center print:hidden">Aksi</th>}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800 print:divide-none">
              {filteredPelanggaran.length === 0 ? (
                <tr>
                  <td colSpan={10} className="px-6 py-8 text-center text-slate-400 print:border print:border-black print:!text-black">
                    Belum ada catatan pelanggaran siswa yang dilaporkan.
                  </td>
                </tr>
              ) : (
                filteredPelanggaran.map((p) => (
                  <tr key={p.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/50 transition-colors print:border-black print:bg-transparent">
                    <td className="px-4 py-3.5 text-xs font-semibold text-slate-500 print:border print:border-black print:!text-black">{new Date(p.tanggal).toLocaleDateString("id-ID")}</td>
                    <td className="px-4 py-3.5 font-bold text-slate-900 dark:text-white print:border print:border-black print:!text-black">
                      <div>{p.siswa?.nama}</div>
                      <div className="text-xs font-normal text-slate-400 print:!text-black">{p.siswa?.nisn}</div>
                    </td>
                    <td className="px-4 py-3.5 font-bold text-blue-600 dark:text-blue-400 print:border print:border-black print:!text-black">{p.siswa?.kelas?.nama || "-"}</td>
                    <td className="px-4 py-3.5 print:border print:border-black">
                      <span className="px-2.5 py-1 bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 text-xs font-semibold rounded-lg print:bg-transparent print:p-0 print:!text-black">
                        {p.kategori}
                      </span>
                    </td>
                    <td className="px-4 py-3.5 max-w-xs font-medium text-slate-800 dark:text-slate-200 print:border print:border-black print:!text-black">
                      <div>{p.namaPelanggaran}</div>
                      {p.keterangan && <div className="text-xs text-slate-400 italic mt-0.5 print:!text-black">{p.keterangan}</div>}
                    </td>
                    <td className="px-4 py-3.5 text-center print:border print:border-black">
                      <span className="px-2.5 py-1 bg-rose-100 text-rose-700 font-bold text-xs rounded-full print:bg-transparent print:p-0 print:!text-black">
                        +{p.poin}
                      </span>
                    </td>
                    <td className="px-4 py-3.5 text-xs font-medium text-slate-600 dark:text-slate-400 print:border print:border-black print:!text-black">
                      {p.pelapor?.nama || "Guru/Staff"}
                    </td>
                    <td className="px-4 py-3.5 text-xs font-semibold text-blue-700 dark:text-blue-300 print:border print:border-black print:!text-black">
                      {p.tindakLanjut || "-"}
                    </td>
                    <td className="px-4 py-3.5 text-center print:border print:border-black">
                      <span className={`px-2.5 py-1 rounded-full text-xs font-bold print:bg-transparent print:p-0 print:!text-black ${
                        p.status === "Selesai / Tuntas"
                          ? "bg-emerald-100 text-emerald-700"
                          : p.status === "Dalam Pembinaan"
                          ? "bg-amber-100 text-amber-700"
                          : "bg-rose-100 text-rose-700"
                      }`}>
                        {p.status}
                      </span>
                    </td>
                    {isFullAccess && (
                      <td className="px-4 py-3.5 text-center print:hidden">
                        <div className="flex items-center justify-center gap-1">
                          <button
                            onClick={() => handleOpenEdit(p)}
                            className="p-1.5 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                            title="Edit / Tindak Lanjut"
                            aria-label="Edit / Tindak Lanjut"
                          >
                            <Pencil size={15} />
                          </button>
                          <button
                            onClick={() => handleDelete(p.id)}
                            className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors"
                            title="Hapus Record"
                            aria-label="Hapus Record"
                          >
                            <Trash2 size={15} />
                          </button>
                        </div>
                      </td>
                    )}
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal Form Pelaporan & Tindak Lanjut Pelanggaran (M3 Mobile-First Bottom Sheet / Dialog) */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-slate-950/50 backdrop-blur-sm z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 animate-in fade-in duration-200">
          <div 
            className="bg-white dark:bg-slate-900 rounded-t-[28px] sm:rounded-3xl p-5 sm:p-6 max-w-lg w-full shadow-2xl space-y-4 max-h-[90vh] overflow-y-auto border-t sm:border border-slate-200/80 dark:border-slate-800 animate-in slide-in-from-bottom sm:zoom-in-95 duration-200"
            style={{ paddingBottom: "env(safe-area-inset-bottom, 0px)" }}
          >
            {/* Mobile Drag Indicator */}
            <div className="w-full flex justify-center pt-1 pb-1 sm:hidden">
              <div className="w-10 h-1 bg-slate-300 dark:bg-slate-700 rounded-full" />
            </div>

            <div className="flex items-center justify-between">
              <h3 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <AlertOctagon className="text-rose-600" size={20} />
                {editingItem ? "Edit / Tindak Lanjut Pelanggaran" : "Laporkan Pelanggaran Siswa"}
              </h3>
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                className="p-1.5 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-3">
              {!editingItem ? (
                /* Panel Pilih Siswa saat buat baru */
                <div className="p-3 bg-gray-50 dark:bg-slate-800 rounded-xl border border-gray-200 dark:border-slate-700 space-y-2">
                  <label className="block text-xs font-bold text-gray-900 dark:text-white">Pilih Siswa</label>
                  <div className="grid grid-cols-2 gap-2">
                    <select
                      value={kelasModal}
                      onChange={(e) => setKelasModal(e.target.value)}
                      className="px-2.5 py-1.5 bg-white dark:bg-slate-900 border rounded-lg text-xs"
                    >
                      <option value="">Semua Kelas</option>
                      {kelases.map((k) => (
                        <option key={k.id} value={k.id}>{k.nama}</option>
                      ))}
                    </select>

                    <input
                      type="text"
                      placeholder="Cari siswa..."
                      value={searchSiswaModal}
                      onChange={(e) => setSearchSiswaModal(e.target.value)}
                      className="px-2.5 py-1.5 bg-white dark:bg-slate-900 border rounded-lg text-xs"
                    />
                  </div>

                  <select
                    required
                    value={selectedSiswaId}
                    onChange={(e) => setSelectedSiswaId(e.target.value)}
                    className="w-full px-3 py-2 bg-white dark:bg-slate-900 border border-gray-200 rounded-xl text-xs font-bold"
                  >
                    {filteredSiswasModal.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.nama} ({s.kelas?.nama || "-"}) - NISN: {s.nisn}
                      </option>
                    ))}
                  </select>
                </div>
              ) : (
                <div className="p-3 bg-blue-50 dark:bg-slate-800 rounded-xl font-bold text-xs text-blue-900 dark:text-blue-300">
                  Siswa: {editingItem.siswa?.nama} ({editingItem.siswa?.kelas?.nama || "-"})
                </div>
              )}

              <div>
                <label className="block text-xs font-semibold text-gray-700 dark:text-slate-300 mb-1">Kategori Pelanggaran</label>
                <select
                  value={kategori}
                  onChange={(e) => setKategori(e.target.value)}
                  className="w-full px-3.5 py-2 bg-gray-50 dark:bg-slate-800 border border-gray-200 rounded-xl text-sm font-semibold"
                >
                  <option value="Kedisiplinan & Waktu">Kedisiplinan & Waktu (Terlambat, Membolos)</option>
                  <option value="Seragam & Kerapian">Seragam & Kerapian (Rambut, Tindik, Sepatu)</option>
                  <option value="Sikap & Perilaku">Sikap & Perilaku (Tidak Sopan, HP saat KBM)</option>
                  <option value="Pelanggaran Berat">Pelanggaran Berat (Merokok, Perkelahian)</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-700 dark:text-slate-300 mb-1">Nama / Uraian Pelanggaran</label>
                <input
                  type="text"
                  required
                  placeholder="Misal: Terlambat masuk sekolah lebih dari 15 menit"
                  value={namaPelanggaran}
                  onChange={(e) => setNamaPelanggaran(e.target.value)}
                  className="w-full px-3.5 py-2 bg-gray-50 dark:bg-slate-800 border border-gray-200 rounded-xl text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-700 dark:text-slate-300 mb-1">Poin Pelanggaran</label>
                <input
                  type="number"
                  min="1"
                  max="100"
                  value={poin}
                  onChange={(e) => setPoin(Number(e.target.value))}
                  className="w-full px-3.5 py-2 bg-gray-50 dark:bg-slate-800 border border-gray-200 rounded-xl text-sm font-bold text-rose-600"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-700 dark:text-slate-300 mb-1">Catatan / Keterangan Pelapor</label>
                <textarea
                  rows={2}
                  placeholder="Catatan tambahan dari guru pelapor..."
                  value={keterangan}
                  onChange={(e) => setKeterangan(e.target.value)}
                  className="w-full px-3.5 py-2 bg-gray-50 dark:bg-slate-800 border border-gray-200 rounded-xl text-xs"
                />
              </div>

              {/* Khusus Akses Full (BK / Kesiswaan) dapat input Tindak Lanjut & Status */}
              {isFullAccess && (
                <>
                  <div className="pt-2 border-t border-gray-200 dark:border-slate-800">
                    <label className="block text-xs font-bold text-blue-700 dark:text-blue-300 mb-1">
                      Tindak Lanjut Pembinaan (Khusus BK & Waka Kesiswaan)
                    </label>
                    <input
                      type="text"
                      placeholder="Misal: Diberi teguran lisan & konseling BK"
                      value={tindakLanjut}
                      onChange={(e) => setTindakLanjut(e.target.value)}
                      className="w-full px-3.5 py-2 bg-blue-50/50 dark:bg-slate-800 border border-blue-200 rounded-xl text-xs font-medium"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-gray-700 dark:text-slate-300 mb-1">Status Penanganan</label>
                    <select
                      value={status}
                      onChange={(e) => setStatus(e.target.value)}
                      className="w-full px-3.5 py-2 bg-gray-50 dark:bg-slate-800 border border-gray-200 rounded-xl text-xs font-bold"
                    >
                      <option value="Dilaporkan">Dilaporkan</option>
                      <option value="Dalam Pembinaan">Dalam Pembinaan BK/Kesiswaan</option>
                      <option value="Selesai / Tuntas">Selesai / Tuntas</option>
                    </select>
                  </div>
                </>
              )}

              <div className="pt-3 flex items-center justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-5 py-2.5 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 rounded-full text-xs sm:text-sm font-semibold transition-all active:scale-95"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={loading}
                  className="px-6 py-2.5 bg-rose-600 hover:bg-rose-700 text-white rounded-full text-xs sm:text-sm font-bold shadow-md shadow-rose-500/25 transition-all flex items-center gap-2 disabled:opacity-50 active:scale-95"
                >
                  {loading && <Loader2 size={16} className="animate-spin" />}
                  Simpan Laporan
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

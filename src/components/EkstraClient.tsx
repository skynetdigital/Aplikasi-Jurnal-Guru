"use client";

import { useState } from "react";
import { KopSurat } from "@/components/KopSurat";
import { getExcelSchoolHeader } from "@/lib/excel-utils";
import { useSession } from "next-auth/react";
import { 
  Trophy, Plus, Users, User, Trash2, Loader2, Pencil, X, Save, FileSpreadsheet, Download, Upload, Printer
} from "lucide-react";
import { toast } from "sonner";
import * as XLSX from "xlsx";
import { 
  createEkstrakurikuler, updateEkstrakurikuler, deleteEkstrakurikuler,
  createPembinaEkstra, deletePembinaEkstra,
  getNilaiEkstra, saveNilaiEkstraBatch, importEkstraExcel, getRekapNilaiEkstra
} from "@/app/actions/ekstra";

interface EkstraClientProps {
  initialEkstra: any[];
  kelasList: any[];
  tahunAjaranList: any[];
  guruList: any[];
  currentUserGuruId?: string;
  pengaturan?: any;
  canManageEkstra?: boolean;
}

export default function EkstraClient({ initialEkstra, kelasList, tahunAjaranList, guruList, currentUserGuruId, pengaturan, canManageEkstra = false }: EkstraClientProps) {
  const { data: session } = useSession();
  const canManage = canManageEkstra;
  
  const [activeTab, setActiveTab] = useState<"daftar" | "nilai" | "rekap">("daftar");
  const [ekstraList, setEkstraList] = useState(initialEkstra);
  const [isLoading, setIsLoading] = useState(false);

  // Tab: Daftar Ekstra
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editData, setEditData] = useState<any>(null);
  
  // Modal Pembina
  const [isPembinaModalOpen, setIsPembinaModalOpen] = useState(false);
  const [activeEkstraForPembina, setActiveEkstraForPembina] = useState<any>(null);

  // Tab: Nilai & Rekap Filters
  const [filterTA, setFilterTA] = useState(tahunAjaranList.find(t => t.isActive)?.id || "");
  const [filterKelas, setFilterKelas] = useState("");
  const [filterEkstra, setFilterEkstra] = useState("");
  const [nilaiData, setNilaiData] = useState<any[]>([]);
  const [rekapData, setRekapData] = useState<any[]>([]);
  const [isFetchingNilai, setIsFetchingNilai] = useState(false);

  // LOGIC: Filter ekstra for current user in "Nilai" tab
  const myEkstraList = canManage 
    ? ekstraList 
    : ekstraList.filter(e => 
        e.pembina?.some((p: any) => p.isInternal && p.guruId === currentUserGuruId)
      );

  // =====================================
  // ACTIONS: CRUD EKSTRA
  // =====================================
  const handleSaveEkstra = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!canManage) return;
    
    setIsLoading(true);
    const formData = new FormData(e.currentTarget);
    const data = {
      kode: formData.get("kode") as string,
      nama: formData.get("nama") as string,
      kategori: formData.get("kategori") as string,
      deskripsi: formData.get("deskripsi") as string,
    };

    try {
      if (editData) {
        await updateEkstrakurikuler(editData.id, data);
        toast.success("Ekstrakurikuler berhasil diupdate");
      } else {
        // Cek Pembina Input
        const includePembina = formData.get("includePembina") === "on";
        let pembinaData = undefined;
        if (includePembina) {
          const isInternal = formData.get("isInternal") === "true";
          pembinaData = {
            isInternal,
            guruId: isInternal ? (formData.get("guruId") as string) : undefined,
            namaEksternal: !isInternal ? (formData.get("namaEksternal") as string) : undefined,
            noTelp: formData.get("noTelp") as string,
          };
        }
        await createEkstrakurikuler(data, pembinaData);
        toast.success("Ekstrakurikuler berhasil ditambahkan");
      }
      setIsModalOpen(false);
      window.location.reload();
    } catch (error: any) {
      toast.error(error.message || "Terjadi kesalahan");
    } finally {
      setIsLoading(false);
    }
  };

  const handleDeleteEkstra = async (id: string) => {
    if (!canManage || !confirm("Yakin ingin menghapus ekstrakurikuler ini?")) return;
    setIsLoading(true);
    try {
      await deleteEkstrakurikuler(id);
      toast.success("Berhasil dihapus");
      setEkstraList(ekstraList.filter(e => e.id !== id));
    } catch (error: any) {
      toast.error(error.message || "Gagal menghapus");
    } finally {
      setIsLoading(false);
    }
  };

  const handleImportEkstraExcel = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = async (evt) => {
      try {
        const bstr = evt.target?.result;
        const wb = XLSX.read(bstr, { type: "binary" });
        const wsname = wb.SheetNames[0];
        const ws = wb.Sheets[wsname];
        const data = XLSX.utils.sheet_to_json(ws) as any[];

        if (data.length === 0) {
          toast.error("Data kosong");
          return;
        }

        setIsLoading(true);
        const res = await importEkstraExcel(data);
        toast.success(`Berhasil mengimpor ${res.imported} ekstrakurikuler`);
        window.location.reload();
      } catch (error: any) {
        toast.error(error.message || "Gagal mengimpor Excel");
      } finally {
        setIsLoading(false);
      }
    };
    reader.readAsBinaryString(file);
    e.target.value = "";
  };

  const handleDownloadTemplateEkstra = () => {
    const wsData = [
      { kode: "PRAM", nama: "Pramuka", kategori: "Wajib", deskripsi: "Wajib untuk kelas 10", pembina: "Budi Santoso" },
      { kode: "FUT", nama: "Futsal", kategori: "Pilihan", deskripsi: "", pembina: "" },
    ];
    const ws = XLSX.utils.json_to_sheet(wsData);
    
    // Auto adjust column widths
    const maxWidths = [10, 20, 15, 30, 25];
    ws["!cols"] = maxWidths.map(w => ({ wch: w }));
    
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Ekstrakurikuler");
    XLSX.writeFile(wb, `Template_Import_Ekstra.xlsx`);
  };

  // =====================================
  // ACTIONS: PEMBINA
  // =====================================
  const handleSavePembina = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!canManage || !activeEkstraForPembina) return;
    
    setIsLoading(true);
    const formData = new FormData(e.currentTarget);
    const isInternal = formData.get("isInternal") === "true";
    const data = {
      ekstrakurikulerId: activeEkstraForPembina.id,
      isInternal,
      guruId: isInternal ? (formData.get("guruId") as string) : null,
      namaEksternal: !isInternal ? (formData.get("namaEksternal") as string) : null,
      noTelp: formData.get("noTelp") as string,
    };

    try {
      await createPembinaEkstra(data);
      toast.success("Pembina berhasil ditambahkan");
      setIsPembinaModalOpen(false);
      window.location.reload();
    } catch (error: any) {
      toast.error(error.message || "Terjadi kesalahan");
    } finally {
      setIsLoading(false);
    }
  };

  const handleDeletePembina = async (id: string) => {
    if (!canManage || !confirm("Hapus pembina ini?")) return;
    try {
      await deletePembinaEkstra(id);
      toast.success("Pembina dihapus");
      window.location.reload();
    } catch (error: any) {
      toast.error(error.message || "Gagal menghapus");
    }
  };

  // =====================================
  // ACTIONS: NILAI
  // =====================================
  const handleFetchNilai = async () => {
    if (!filterTA || !filterKelas || !filterEkstra) {
      toast.error("Pilih Tahun Ajaran, Kelas, dan Ekstrakurikuler terlebih dahulu");
      return;
    }
    setIsFetchingNilai(true);
    try {
      const data = await getNilaiEkstra(filterKelas, filterEkstra, filterTA);
      setNilaiData(data);
    } catch (error: any) {
      toast.error(error.message || "Gagal mengambil data nilai");
    } finally {
      setIsFetchingNilai(false);
    }
  };

  const handleNilaiChange = (siswaId: string, field: "nilai" | "deskripsi", value: string) => {
    setNilaiData(prev => prev.map(item => 
      item.siswa.id === siswaId ? { ...item, [field]: value } : item
    ));
  };

  const handleSaveNilaiAll = async () => {
    setIsLoading(true);
    try {
      const dataToSave = nilaiData.map(item => ({
        siswaId: item.siswa.id,
        nilai: item.nilai,
        deskripsi: item.deskripsi
      }));
      await saveNilaiEkstraBatch(filterEkstra, filterTA, dataToSave);
      toast.success("Nilai ekstrakurikuler berhasil disimpan");
    } catch (error: any) {
      toast.error("Gagal menyimpan nilai");
    } finally {
      setIsLoading(false);
    }
  };

  const handleDownloadTemplateNilai = () => {
    if (!filterTA || !filterKelas || !filterEkstra) {
      toast.error("Silakan pilih Tahun Ajaran, Kelas, dan Ekstra terlebih dahulu");
      return;
    }
    
    const ekstraName = ekstraList.find(e => e.id === filterEkstra)?.nama || "Ekstra";
    const kelasName = kelasList.find(k => k.id === filterKelas)?.nama || "Kelas";
    
    let wsData = [];
    if (nilaiData.length > 0) {
      wsData = nilaiData.map((item, index) => ({
        No: index + 1,
        "Siswa ID": item.siswa.id,
        NISN: item.siswa.nisn,
        "Nama Siswa": item.siswa.nama,
        "Nilai (A/B/C/D)": item.nilai || "",
        "Deskripsi / Keterangan": item.deskripsi || ""
      }));
    } else {
      wsData = [{
        No: 1,
        "Siswa ID": "Harap Tampilkan Siswa di Aplikasi terlebih dahulu",
        NISN: "",
        "Nama Siswa": "",
        "Nilai (A/B/C/D)": "",
        "Deskripsi / Keterangan": ""
      }];
    }

    const ws = XLSX.utils.json_to_sheet(wsData);
    
    // Auto adjust column widths
    const maxWidths = [5, 35, 15, 25, 15, 30];
    ws["!cols"] = maxWidths.map(w => ({ wch: w }));
    
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Nilai Ekstra");
    XLSX.writeFile(wb, `Template_Nilai_${ekstraName}_${kelasName}.xlsx`);
  };

  const handleUploadExcelNilai = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = async (evt) => {
      try {
        const bstr = evt.target?.result;
        const wb = XLSX.read(bstr, { type: "binary" });
        const wsname = wb.SheetNames[0];
        const ws = wb.Sheets[wsname];
        const data = XLSX.utils.sheet_to_json(ws) as any[];

        const newData = [...nilaiData];
        let updatedCount = 0;

        data.forEach((row) => {
          const siswaId = row["Siswa ID"];
          const nilai = row["Nilai (A/B/C/D)"];
          const deskripsi = row["Deskripsi / Keterangan"];
          
          if (siswaId) {
            const index = newData.findIndex(item => item.siswa.id === siswaId);
            if (index !== -1) {
              if (nilai !== undefined) newData[index].nilai = String(nilai);
              if (deskripsi !== undefined) newData[index].deskripsi = String(deskripsi);
              updatedCount++;
            }
          }
        });

        setNilaiData(newData);
        toast.success(`${updatedCount} data siswa berhasil di-mapping. Silakan klik Simpan Semua.`);
      } catch (error) {
        toast.error("Format Excel tidak valid");
      }
    };
    reader.readAsBinaryString(file);
    e.target.value = "";
  };

  // =====================================
  // ACTIONS: REKAP
  // =====================================
  const handleFetchRekap = async () => {
    if (!filterTA || !filterKelas) {
      toast.error("Pilih Tahun Ajaran dan Kelas");
      return;
    }
    setIsFetchingNilai(true);
    try {
      const data = await getRekapNilaiEkstra(filterKelas, filterTA);
      setRekapData(data);
    } catch (error: any) {
      toast.error(error.message || "Gagal mengambil data rekap");
    } finally {
      setIsFetchingNilai(false);
    }
  };

  const handlePrint = () => {
    window.print();
  };

  const handleExportRekapExcel = () => {
    const schoolHeader = getExcelSchoolHeader(pengaturan, "LAPORAN REKAPITULASI NILAI EKSTRAKURIKULER");
    const kelasName = kelasList.find(k => k.id === filterKelas)?.nama || "Kelas";
    
    const tableHeaders = [["No", "NISN", "Nama Siswa", "Ekstrakurikuler (Nilai)"]];

    const rows = rekapData.map((item, index) => {
      const rekapArr = item.rekap || [];
      const ekstraStr = rekapArr.length === 0 
        ? "-" 
        : rekapArr.map((r: any) => `${r.namaEkstra} (${r.nilai || "-"})`).join(", ");
        
      return [
        index + 1,
        item.siswa.nisn,
        item.siswa.nama,
        ekstraStr
      ];
    });

    const worksheetData = [...schoolHeader, ...tableHeaders, ...rows];
    const ws = XLSX.utils.aoa_to_sheet(worksheetData);
    
    // Auto adjust column widths
    const maxWidths = [5, 15, 30, 30];
    ws["!cols"] = maxWidths.map(w => ({ wch: w }));
    
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Rekap");
    XLSX.writeFile(wb, `Rekap_Ekstra_${kelasName}.xlsx`);
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-500 w-full min-w-0 max-w-full overflow-hidden pb-12 print:p-0 print:m-0 print:space-y-0">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-gradient-to-r from-blue-600 to-sky-600 p-4 sm:p-6 rounded-[24px] shadow-lg text-white print:hidden">
        <div className="flex items-center gap-3">
          <div className="p-2.5 bg-white/20 backdrop-blur-sm rounded-xl">
            <Trophy className="w-7 h-7 text-white" />
          </div>
          <div>
            <h1 className="text-xl sm:text-2xl font-bold">Ekstrakurikuler</h1>
            <p className="text-blue-100 text-xs sm:text-sm mt-0.5">Manajemen daftar, pembina, dan rekapitulasi nilai</p>
          </div>
        </div>
      </div>

      <div className="flex space-x-1.5 p-1 bg-slate-100 dark:bg-slate-800 rounded-full max-w-lg print:hidden overflow-x-auto select-none">
        <button
          onClick={() => setActiveTab("daftar")}
          className={`flex-1 py-2 px-3 sm:px-4 rounded-full text-xs sm:text-sm font-semibold transition-all whitespace-nowrap active:scale-95 ${
            activeTab === "daftar" ? "bg-white dark:bg-slate-900 text-blue-600 dark:text-blue-400 shadow-xs" : "text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200"
          }`}
        >
          Daftar Ekstra
        </button>
        <button
          onClick={() => {
            setActiveTab("nilai");
            setNilaiData([]);
            setFilterEkstra("");
          }}
          className={`flex-1 py-2 px-3 sm:px-4 rounded-full text-xs sm:text-sm font-semibold transition-all whitespace-nowrap active:scale-95 ${
            activeTab === "nilai" ? "bg-white dark:bg-slate-900 text-blue-600 dark:text-blue-400 shadow-xs" : "text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200"
          }`}
        >
          Input Nilai
        </button>
        <button
          onClick={() => {
            setActiveTab("rekap");
            setRekapData([]);
          }}
          className={`flex-1 py-2 px-3 sm:px-4 rounded-full text-xs sm:text-sm font-semibold transition-all whitespace-nowrap active:scale-95 ${
            activeTab === "rekap" ? "bg-white dark:bg-slate-900 text-blue-600 dark:text-blue-400 shadow-xs" : "text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200"
          }`}
        >
          Rekap Nilai
        </button>
      </div>

      {activeTab === "daftar" && (
        <div className="bg-white dark:bg-slate-900 rounded-[28px] shadow-sm border border-slate-200/80 dark:border-slate-800 overflow-hidden print:hidden">
          <div className="p-4 sm:p-6 border-b border-slate-100 dark:border-slate-800 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 bg-slate-50/50 dark:bg-slate-800/50">
            <div>
              <h2 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white">Data Ekstrakurikuler & Pembina</h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">Kelola daftar kegiatan ekstrakurikuler beserta pembinanya.</p>
            </div>
            {canManage && (
              <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto">
                <button onClick={handleDownloadTemplateEkstra} className="flex-1 sm:flex-none text-xs px-3 py-2 bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-900/50 hover:bg-emerald-100 rounded-full font-bold transition-colors flex items-center justify-center gap-1.5 active:scale-95">
                  <Download size={14} /> Template
                </button>
                <label className="flex-1 sm:flex-none text-xs px-3 py-2 bg-blue-50 text-blue-700 dark:bg-blue-950/40 dark:text-blue-300 border border-blue-200 dark:border-blue-900/50 hover:bg-blue-100 rounded-full font-bold transition-colors flex items-center justify-center gap-1.5 cursor-pointer active:scale-95">
                  <Upload size={14} /> Import
                  <input type="file" accept=".xlsx,.xls" onChange={handleImportEkstraExcel} className="hidden" />
                </label>
                <button
                  onClick={() => { setEditData(null); setIsModalOpen(true); }}
                  className="w-full sm:w-auto bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-full text-xs font-bold transition-all flex items-center justify-center gap-2 active:scale-95 touch-target"
                >
                  <Plus size={16} /> Tambah Ekstra
                </button>
              </div>
            )}
          </div>

          {/* Mobile Card View (sm:hidden) */}
          <div className="sm:hidden space-y-3 p-4">
            {ekstraList.length === 0 ? (
              <div className="p-8 text-center text-slate-400 text-xs">Belum ada data ekstrakurikuler.</div>
            ) : (
              ekstraList.map((ekstra) => (
                <div key={ekstra.id} className="p-3.5 bg-slate-50/70 dark:bg-slate-800/40 rounded-2xl border border-slate-200/70 dark:border-slate-800 space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-bold text-xs text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-950/40 px-2.5 py-0.5 rounded-full">
                      {ekstra.kode}
                    </span>
                    <span className="text-xs text-slate-500">{ekstra.kategori}</span>
                  </div>
                  <div>
                    <h4 className="font-bold text-sm text-slate-900 dark:text-white">{ekstra.nama}</h4>
                    {ekstra.deskripsi && <p className="text-xs text-slate-500 mt-0.5 line-clamp-2">{ekstra.deskripsi}</p>}
                  </div>
                  <div className="pt-2 border-t border-slate-200/50 dark:border-slate-800 space-y-1">
                    <div className="text-[11px] font-semibold text-slate-600 dark:text-slate-300">Pembina:</div>
                    {ekstra.pembina?.length > 0 ? (
                      <div className="space-y-1">
                        {ekstra.pembina.map((p: any) => (
                          <div key={p.id} className="text-xs text-slate-700 dark:text-slate-300 flex items-center justify-between">
                            <span>{p.isInternal ? p.guru?.nama : p.namaEksternal}</span>
                            {canManage && (
                              <button onClick={() => handleDeletePembina(p.id)} className="text-rose-500 p-1" aria-label="Hapus Pembina">
                                <Trash2 size={12} />
                              </button>
                            )}
                          </div>
                        ))}
                      </div>
                    ) : (
                      <span className="text-xs text-slate-400 italic">Belum ada pembina</span>
                    )}
                  </div>
                  {canManage && (
                    <div className="flex items-center justify-between pt-2 border-t border-slate-200/50 dark:border-slate-800">
                      <button
                        onClick={() => { setActiveEkstraForPembina(ekstra); setIsPembinaModalOpen(true); }}
                        className="text-xs text-blue-600 font-bold flex items-center gap-1 active:scale-95"
                      >
                        <Plus size={13} /> Pembina
                      </button>
                      <div className="flex items-center gap-1">
                        <button onClick={() => { setEditData(ekstra); setIsModalOpen(true); }} className="p-2 text-slate-400 hover:text-blue-600 rounded-full active:scale-95" aria-label="Edit Ekstra">
                          <Pencil size={15} />
                        </button>
                        <button onClick={() => handleDeleteEkstra(ekstra.id)} className="p-2 text-slate-400 hover:text-rose-600 rounded-full active:scale-95" aria-label="Hapus Ekstra">
                          <Trash2 size={15} />
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              ))
            )}
          </div>

          {/* Desktop Table View (hidden sm:block) */}
          <div className="hidden sm:block overflow-x-auto">
            <table className="w-full text-left text-sm text-slate-600 dark:text-slate-300">
              <thead className="bg-slate-50 dark:bg-slate-800/60 text-slate-700 dark:text-slate-200 text-xs uppercase font-semibold">
                <tr>
                  <th className="px-6 py-4">Kode</th>
                  <th className="px-6 py-4">Ekstrakurikuler</th>
                  <th className="px-6 py-4">Nama Pembina</th>
                  <th className="px-6 py-4">Deskripsi</th>
                  {canManage && <th className="px-6 py-4 text-center">Aksi</th>}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {ekstraList.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="px-6 py-8 text-center text-slate-400">Belum ada data ekstrakurikuler.</td>
                  </tr>
                ) : (
                  ekstraList.map((ekstra) => (
                    <tr key={ekstra.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors">
                      <td className="px-6 py-4 font-medium text-blue-600 dark:text-blue-400">{ekstra.kode}</td>
                      <td className="px-6 py-4">
                        <div className="font-bold text-slate-900 dark:text-slate-100">{ekstra.nama}</div>
                        <div className="text-xs text-slate-500">{ekstra.kategori}</div>
                      </td>
                      <td className="px-6 py-4">
                        {ekstra.pembina?.length > 0 ? (
                          <div className="space-y-1.5">
                            {ekstra.pembina.map((p: any) => (
                              <div key={p.id} className="flex items-center justify-between bg-blue-50/50 dark:bg-blue-900/20 px-2.5 py-1 rounded-md border border-blue-100/50 dark:border-blue-900/50">
                                <div className="flex items-center gap-2">
                                  <User size={14} className={p.isInternal ? "text-blue-500" : "text-amber-500"} />
                                  <span className="font-medium text-slate-700 dark:text-slate-300">{p.isInternal ? p.guru?.nama : p.namaEksternal}</span>
                                  {!p.isInternal && <span className="text-[10px] bg-amber-100 text-amber-700 px-1 rounded-sm">Eksternal</span>}
                                </div>
                                {canManage && (
                                  <button onClick={() => handleDeletePembina(p.id)} className="text-rose-400 hover:text-rose-600 p-0.5" title="Hapus Pembina" aria-label="Hapus Pembina">
                                    <Trash2 size={13} />
                                  </button>
                                )}
                              </div>
                            ))}
                          </div>
                        ) : (
                          <span className="text-slate-400 italic text-xs">Belum ada pembina</span>
                        )}
                        {canManage && (
                          <button 
                            onClick={() => { setActiveEkstraForPembina(ekstra); setIsPembinaModalOpen(true); }}
                            className="mt-2 text-xs text-blue-600 hover:text-blue-700 font-medium flex items-center gap-1"
                          >
                            <Plus size={12} /> Tambah Pembina
                          </button>
                        )}
                      </td>
                      <td className="px-6 py-4 text-slate-500 text-xs w-1/3">
                        {ekstra.deskripsi || "-"}
                      </td>
                      {canManage && (
                        <td className="px-6 py-4">
                          <div className="flex items-center justify-center gap-2">
                            <button onClick={() => { setEditData(ekstra); setIsModalOpen(true); }} className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors" title="Edit Ekstra" aria-label="Edit Ekstra">
                              <Pencil size={16} />
                            </button>
                            <button onClick={() => handleDeleteEkstra(ekstra.id)} className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors" title="Hapus Ekstra" aria-label="Hapus Ekstra">
                              <Trash2 size={16} />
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
      )}

      {activeTab === "nilai" && (
        <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-sm border border-gray-100 dark:border-slate-800 p-4 sm:p-6 w-full min-w-0 max-w-full overflow-hidden print:hidden">
          <div className="mb-4">
            <h2 className="text-lg font-bold text-gray-900 dark:text-white">Input Nilai Ekstrakurikuler</h2>
            {!canManage && <p className="text-sm text-gray-500">Anda hanya dapat mengisi nilai untuk ekstrakurikuler yang Anda bina.</p>}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-4 gap-4 mb-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-slate-300 mb-1">Tahun Ajaran</label>
              <select className="w-full rounded-xl border border-gray-200 dark:border-slate-700 dark:bg-slate-800 dark:text-white p-2.5 text-sm focus:ring-2 focus:ring-blue-500" value={filterTA} onChange={e => setFilterTA(e.target.value)}>
                <option value="">Pilih Tahun</option>
                {tahunAjaranList.map(t => <option key={t.id} value={t.id}>{t.nama} (Smt {t.semester})</option>)}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-slate-300 mb-1">Kelas</label>
              <select className="w-full rounded-xl border border-gray-200 dark:border-slate-700 dark:bg-slate-800 dark:text-white p-2.5 text-sm focus:ring-2 focus:ring-blue-500" value={filterKelas} onChange={e => setFilterKelas(e.target.value)}>
                <option value="">Pilih Kelas</option>
                {kelasList.map(k => <option key={k.id} value={k.id}>{k.nama}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-slate-300 mb-1">Ekstrakurikuler</label>
              <select className="w-full rounded-xl border border-gray-200 dark:border-slate-700 dark:bg-slate-800 dark:text-white p-2.5 text-sm focus:ring-2 focus:ring-blue-500" value={filterEkstra} onChange={e => setFilterEkstra(e.target.value)}>
                <option value="">Pilih Ekstra</option>
                {myEkstraList.map(e => <option key={e.id} value={e.id}>{e.nama}</option>)}
              </select>
            </div>
            <div className="flex items-end">
              <button 
                onClick={handleFetchNilai}
                disabled={isFetchingNilai}
                className="w-full bg-blue-600 hover:bg-blue-700 text-white rounded-xl py-2.5 text-sm font-medium flex justify-center items-center gap-2 transition-colors disabled:opacity-50"
              >
                {isFetchingNilai ? <Loader2 size={18} className="animate-spin" /> : "Tampilkan Siswa"}
              </button>
            </div>
          </div>

          <div className="flex flex-wrap gap-2 mb-6">
             <button onClick={handleDownloadTemplateNilai} className="flex items-center gap-2 px-3 py-1.5 text-sm font-medium text-green-700 bg-green-50 rounded-lg hover:bg-green-100 border border-green-200 transition-colors">
               <Download size={16} /> Template Excel
             </button>
             <label className="flex items-center gap-2 px-3 py-1.5 text-sm font-medium text-blue-700 bg-blue-50 rounded-lg hover:bg-blue-100 border border-blue-200 transition-colors cursor-pointer">
               <Upload size={16} /> Import Excel
               <input type="file" accept=".xlsx,.xls" onChange={handleUploadExcelNilai} className="hidden" />
             </label>
          </div>

          {myEkstraList.length === 0 && !canManage && (
            <div className="bg-orange-50 border border-orange-200 text-orange-700 p-4 rounded-xl flex items-center gap-3">
              <Users size={20} />
              <div>
                <p className="font-semibold">Anda belum menjadi pembina ekstrakurikuler apa pun.</p>
                <p className="text-sm">Silakan hubungi Waka Kesiswaan atau Admin untuk menetapkan Anda sebagai Pembina Ekstrakurikuler terlebih dahulu.</p>
              </div>
            </div>
          )}

          {nilaiData.length > 0 && filterEkstra && (
            <div className="border-t border-gray-100 dark:border-slate-800 pt-6 animate-in fade-in duration-300">
              <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-4">Daftar Nilai Siswa</h3>

              {/* Mobile Card List (sm:hidden) */}
              <div className="sm:hidden space-y-3 mb-4">
                {nilaiData.map((item, index) => (
                  <div key={item.siswa.id} className="p-3.5 rounded-2xl border border-gray-200 dark:border-slate-800 bg-white dark:bg-slate-900 space-y-3 shadow-xs">
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2.5 min-w-0">
                        <span className="w-7 h-7 rounded-full bg-blue-50 dark:bg-blue-900/40 text-blue-700 dark:text-blue-300 font-bold text-xs flex items-center justify-center shrink-0">
                          {index + 1}
                        </span>
                        <div className="min-w-0">
                          <p className="font-semibold text-sm text-gray-900 dark:text-white truncate">{item.siswa.nama}</p>
                          <p className="text-xs text-gray-500 font-mono">NISN: {item.siswa.nisn || "-"}</p>
                        </div>
                      </div>
                      <div className="shrink-0 w-20">
                        <input 
                          type="text" 
                          className="w-full border border-gray-200 dark:border-slate-700 rounded-xl py-2 px-2 uppercase font-bold text-center text-sm focus:ring-2 focus:ring-blue-500 bg-gray-50/50 dark:bg-slate-800 dark:text-white" 
                          placeholder="A/B/C"
                          value={item.nilai}
                          onChange={(e) => handleNilaiChange(item.siswa.id, "nilai", e.target.value)}
                        />
                      </div>
                    </div>
                    <div>
                      <label className="text-[11px] font-medium text-gray-500 dark:text-slate-400 block mb-1">Keterangan / Deskripsi</label>
                      <input 
                        type="text" 
                        className="w-full border border-gray-200 dark:border-slate-700 rounded-xl py-2 px-3 text-xs focus:ring-2 focus:ring-blue-500 dark:bg-slate-800 dark:text-white" 
                        placeholder="Sangat Aktif / Berprestasi..."
                        value={item.deskripsi}
                        onChange={(e) => handleNilaiChange(item.siswa.id, "deskripsi", e.target.value)}
                      />
                    </div>
                  </div>
                ))}
              </div>

              {/* Desktop Table (hidden sm:block) */}
              <div className="hidden sm:block overflow-x-auto rounded-xl border border-gray-200 dark:border-slate-700">
                <table className="w-full text-sm text-left text-gray-600 dark:text-slate-300">
                  <thead className="bg-gray-50 dark:bg-slate-800 text-gray-700 dark:text-slate-200 font-semibold uppercase text-xs">
                    <tr>
                      <th className="px-4 py-3 w-12 text-center">No</th>
                      <th className="px-4 py-3">NISN</th>
                      <th className="px-4 py-3 w-1/3">Nama Siswa</th>
                      <th className="px-4 py-3">Nilai (A/B/C/D)</th>
                      <th className="px-4 py-3">Deskripsi / Keterangan</th>
                    </tr>
                  </thead>
                  <tbody>
                    {nilaiData.map((item, index) => (
                      <tr key={item.siswa.id} className="border-b border-gray-100 dark:border-slate-800 hover:bg-gray-50/50 dark:hover:bg-slate-800/50">
                        <td className="px-4 py-3 text-center">{index + 1}</td>
                        <td className="px-4 py-3">{item.siswa.nisn}</td>
                        <td className="px-4 py-3 font-medium text-gray-900 dark:text-white">{item.siswa.nama}</td>
                        <td className="px-4 py-3">
                          <input 
                            type="text" 
                            className="w-full max-w-[120px] border border-gray-200 dark:border-slate-700 dark:bg-slate-800 dark:text-white rounded-lg p-2 uppercase font-semibold text-center focus:ring-2 focus:ring-blue-500" 
                            placeholder="A/B/C"
                            value={item.nilai}
                            onChange={(e) => handleNilaiChange(item.siswa.id, "nilai", e.target.value)}
                          />
                        </td>
                        <td className="px-4 py-3">
                          <input 
                            type="text" 
                            className="w-full border border-gray-200 dark:border-slate-700 dark:bg-slate-800 dark:text-white rounded-lg p-2 focus:ring-2 focus:ring-blue-500" 
                            placeholder="Sangat Baik / Aktif..."
                            value={item.deskripsi}
                            onChange={(e) => handleNilaiChange(item.siswa.id, "deskripsi", e.target.value)}
                          />
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="mt-6 flex justify-end">
                <button
                  onClick={handleSaveNilaiAll}
                  disabled={isLoading}
                  className="w-full sm:w-auto bg-blue-600 hover:bg-blue-700 text-white px-6 py-2.5 rounded-xl text-sm font-medium transition-all flex items-center justify-center gap-2 shadow-sm"
                >
                  {isLoading ? <Loader2 size={18} className="animate-spin" /> : <Save size={18} />}
                  Simpan Semua Nilai
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {activeTab === "rekap" && (
        <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-sm border border-gray-100 dark:border-slate-800 p-4 sm:p-6 w-full min-w-0 max-w-full overflow-hidden print:border-none print:shadow-none print:bg-transparent print:p-0 print:rounded-none">
          <div className="mb-4 print:hidden">
            <h2 className="text-lg font-bold text-gray-900 dark:text-white">Rekapitulasi Nilai Ekstrakurikuler</h2>
            <p className="text-sm text-gray-500">Lihat rekapitulasi nilai seluruh siswa di satu kelas.</p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6 print:hidden">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-slate-300 mb-1">Tahun Ajaran</label>
              <select className="w-full rounded-xl border border-gray-200 dark:border-slate-700 dark:bg-slate-800 dark:text-white p-2.5 text-sm focus:ring-2 focus:ring-blue-500" value={filterTA} onChange={e => setFilterTA(e.target.value)}>
                <option value="">Pilih Tahun</option>
                {tahunAjaranList.map(t => <option key={t.id} value={t.id}>{t.nama} (Smt {t.semester})</option>)}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-slate-300 mb-1">Kelas</label>
              <select className="w-full rounded-xl border border-gray-200 dark:border-slate-700 dark:bg-slate-800 dark:text-white p-2.5 text-sm focus:ring-2 focus:ring-blue-500" value={filterKelas} onChange={e => setFilterKelas(e.target.value)}>
                <option value="">Pilih Kelas</option>
                {kelasList.map(k => <option key={k.id} value={k.id}>{k.nama}</option>)}
              </select>
            </div>
            <div className="flex items-end">
              <button 
                onClick={handleFetchRekap}
                disabled={isFetchingNilai}
                className="w-full bg-blue-600 hover:bg-blue-700 text-white rounded-xl py-2.5 text-sm font-medium flex justify-center items-center gap-2 transition-colors disabled:opacity-50"
              >
                {isFetchingNilai ? <Loader2 size={18} className="animate-spin" /> : "Tampilkan Rekap"}
              </button>
            </div>
          </div>

          {rekapData.length > 0 && (
            <div className="animate-in fade-in duration-300">
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-4 print:hidden border-t border-gray-100 dark:border-slate-800 pt-6">
                <h3 className="text-lg font-bold text-gray-900 dark:text-white">Hasil Rekapitulasi</h3>
                <div className="flex gap-2 w-full sm:w-auto">
                  <button onClick={handleExportRekapExcel} className="flex-1 sm:flex-none justify-center flex items-center gap-2 px-3 py-2 text-sm font-medium text-green-700 bg-green-50 dark:bg-green-950/40 dark:text-green-300 rounded-xl hover:bg-green-100 border border-green-200 dark:border-green-800 transition-colors">
                    <FileSpreadsheet size={16} /> Excel
                  </button>
                  <button onClick={handlePrint} className="flex-1 sm:flex-none justify-center flex items-center gap-2 px-3 py-2 text-sm font-medium text-gray-700 dark:text-slate-200 bg-gray-50 dark:bg-slate-800 rounded-xl hover:bg-gray-200 border border-gray-300 dark:border-slate-700 transition-colors">
                    <Printer size={16} /> Cetak PDF
                  </button>
                </div>
              </div>

              <KopSurat pengaturan={pengaturan} />

              <div className="hidden print:block text-center font-bold text-lg mb-4 uppercase">
                REKAPITULASI NILai EKSTRAKURIKULER<br/>
                KELAS {kelasList.find(k => k.id === filterKelas)?.nama}
              </div>

              {/* Mobile Card List (sm:hidden print:hidden) */}
              <div className="sm:hidden print:hidden space-y-3">
                {rekapData.map((item, index) => (
                  <div key={item.siswa.id} className="p-3.5 rounded-2xl border border-gray-200 dark:border-slate-800 bg-white dark:bg-slate-900 space-y-2.5 shadow-xs">
                    <div className="flex items-center gap-2.5">
                      <span className="w-7 h-7 rounded-full bg-blue-50 dark:bg-blue-900/40 text-blue-700 dark:text-blue-300 font-bold text-xs flex items-center justify-center shrink-0">
                        {index + 1}
                      </span>
                      <div className="min-w-0 flex-1">
                        <p className="font-semibold text-sm text-gray-900 dark:text-white truncate">{item.siswa.nama}</p>
                        <p className="text-xs text-gray-500 font-mono">NISN: {item.siswa.nisn || "-"}</p>
                      </div>
                    </div>
                    <div className="pt-2 border-t border-gray-100 dark:border-slate-800">
                      <p className="text-[11px] font-medium text-gray-500 dark:text-slate-400 mb-1.5">Ekstrakurikuler & Nilai:</p>
                      {item.rekap && item.rekap.length > 0 ? (
                        <div className="space-y-1.5">
                          {item.rekap.map((r: any, idx: number) => (
                            <div key={idx} className="flex items-center justify-between bg-gray-50 dark:bg-slate-800/60 rounded-xl px-3 py-1.5 text-xs">
                              <span className="font-semibold text-gray-800 dark:text-slate-200 truncate">{r.namaEkstra}</span>
                              <div className="flex items-center gap-1.5 shrink-0">
                                <span className="px-2 py-0.5 rounded-full bg-blue-100 text-blue-800 dark:bg-blue-900/50 dark:text-blue-300 font-bold text-[11px]">
                                  {r.nilai || "-"}
                                </span>
                                {r.deskripsi && <span className="text-[11px] text-gray-500 truncate max-w-[120px]">({r.deskripsi})</span>}
                              </div>
                            </div>
                          ))}
                        </div>
                      ) : (
                        <span className="text-gray-400 italic text-xs">Belum ada nilai ekstra</span>
                      )}
                    </div>
                  </div>
                ))}
              </div>

              {/* Desktop & Print Table (hidden sm:block print:block) */}
              <div className="hidden sm:block print:block overflow-x-auto rounded-xl border border-gray-200 print:overflow-visible print:border-none print:rounded-none">
                <table className="w-full text-sm text-left text-gray-600 print:!text-black print:border-collapse print:border print:border-black">
                  <thead className="bg-gray-50 text-gray-700 font-semibold uppercase text-xs print:bg-transparent print:!text-black">
                    <tr>
                      <th className="px-4 py-3 w-12 text-center print:border print:border-black">No</th>
                      <th className="px-4 py-3 print:border print:border-black">NISN</th>
                      <th className="px-4 py-3 w-1/3 print:border print:border-black">Nama Siswa</th>
                      <th className="px-4 py-3 print:border print:border-black">Ekstrakurikuler (Nilai)</th>
                    </tr>
                  </thead>
                  <tbody>
                    {rekapData.map((item, index) => (
                      <tr key={item.siswa.id} className="border-b border-gray-100 hover:bg-gray-50/50 print:border-black">
                        <td className="px-4 py-3 text-center print:border print:border-black print:py-1">{index + 1}</td>
                        <td className="px-4 py-3 print:border print:border-black print:py-1">{item.siswa.nisn}</td>
                        <td className="px-4 py-3 font-medium text-gray-900 print:border print:border-black print:py-1">{item.siswa.nama}</td>
                        <td className="px-4 py-3 print:border print:border-black print:py-1">
                          {item.rekap && item.rekap.length > 0 ? (
                            <ul className="list-disc list-inside">
                              {item.rekap.map((r: any, idx: number) => (
                                <li key={idx}>
                                  <span className="font-semibold">{r.namaEkstra}</span>: {r.nilai || "-"} 
                                  {r.deskripsi ? ` (${r.deskripsi})` : ""}
                                </li>
                              ))}
                            </ul>
                          ) : (
                            <span className="text-gray-400 italic">-</span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="hidden print:flex justify-end mt-12 pr-12">
                <div className="text-center">
                  <p className="mb-16">Mengetahui,<br/>Kepala Sekolah</p>
                  <p className="font-bold underline">{pengaturan?.kepalaSekolah || "________________________"}</p>
                  <p>NIP. {pengaturan?.nipKepalaSekolah || "-"}</p>
                </div>
              </div>

            </div>
          )}
        </div>
      )}

      {/* Modal CRUD Ekstra */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-gray-900/50 backdrop-blur-sm print:hidden">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-md overflow-hidden animate-in zoom-in-95 duration-200 max-h-[90vh] overflow-y-auto">
            <div className="px-6 py-4 border-b border-gray-100 flex justify-between items-center bg-gray-50 sticky top-0 z-10">
              <h3 className="text-lg font-bold text-gray-900">{editData ? "Edit Ekstrakurikuler" : "Tambah Ekstrakurikuler"}</h3>
              <button onClick={() => setIsModalOpen(false)} className="text-gray-400 hover:text-gray-600"><X size={20} /></button>
            </div>
            <form onSubmit={handleSaveEkstra} className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Kode</label>
                <input required name="kode" defaultValue={editData?.kode} type="text" className="w-full border border-gray-300 rounded-xl px-4 py-2 focus:ring-2 focus:ring-blue-500 outline-none" placeholder="Ex: PRAM" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Nama Ekstrakurikuler</label>
                <input required name="nama" defaultValue={editData?.nama} type="text" className="w-full border border-gray-300 rounded-xl px-4 py-2 focus:ring-2 focus:ring-blue-500 outline-none" placeholder="Ex: Pramuka" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Kategori</label>
                <select name="kategori" defaultValue={editData?.kategori || "Pilihan"} className="w-full border border-gray-300 rounded-xl px-4 py-2 focus:ring-2 focus:ring-blue-500 outline-none">
                  <option value="Wajib">Wajib</option>
                  <option value="Pilihan">Pilihan</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Deskripsi (Opsional)</label>
                <textarea name="deskripsi" defaultValue={editData?.deskripsi} rows={3} className="w-full border border-gray-300 rounded-xl px-4 py-2 focus:ring-2 focus:ring-blue-500 outline-none"></textarea>
              </div>

              {!editData && (
                <div className="border border-blue-100 bg-blue-50/30 p-4 rounded-xl space-y-4 mt-2">
                  <div className="flex items-center gap-2">
                    <input type="checkbox" id="includePembina" name="includePembina" className="w-4 h-4 text-blue-600 rounded" 
                           onChange={(e) => {
                             const el = document.getElementById("pembinaFields");
                             if (e.target.checked) el?.classList.remove("hidden");
                             else el?.classList.add("hidden");
                           }}
                    />
                    <label htmlFor="includePembina" className="text-sm font-bold text-gray-700 cursor-pointer">
                      Sekaligus Tambahkan Pembina Utama
                    </label>
                  </div>
                  
                  <div id="pembinaFields" className="hidden space-y-4 pt-2 border-t border-blue-100">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Status Pembina</label>
                      <select 
                        name="isInternal" 
                        className="w-full border border-gray-300 rounded-xl px-4 py-2 focus:ring-2 focus:ring-blue-500 outline-none text-sm"
                        onChange={(e) => {
                          const form = e.target.form;
                          if (e.target.value === "true") {
                            form?.querySelector('#form-guruId-wrap')?.classList.remove('hidden');
                            form?.querySelector('#form-eksternal-wrap')?.classList.add('hidden');
                          } else {
                            form?.querySelector('#form-guruId-wrap')?.classList.add('hidden');
                            form?.querySelector('#form-eksternal-wrap')?.classList.remove('hidden');
                          }
                        }}
                      >
                        <option value="true">Guru Sekolah (Internal)</option>
                        <option value="false">Pihak Luar (Eksternal)</option>
                      </select>
                    </div>
                    <div id="form-guruId-wrap">
                      <label className="block text-sm font-medium text-gray-700 mb-1">Pilih Guru</label>
                      <select name="guruId" className="w-full border border-gray-300 rounded-xl px-4 py-2 focus:ring-2 focus:ring-blue-500 outline-none text-sm">
                        <option value="">Pilih Guru...</option>
                        {guruList.map(g => <option key={g.id} value={g.id}>{g.nama}</option>)}
                      </select>
                    </div>
                    <div id="form-eksternal-wrap" className="hidden">
                      <label className="block text-sm font-medium text-gray-700 mb-1">Nama Pembina Luar</label>
                      <input name="namaEksternal" type="text" className="w-full border border-gray-300 rounded-xl px-4 py-2 focus:ring-2 focus:ring-blue-500 outline-none text-sm" placeholder="Nama Lengkap Pembina" />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">No. Telp / WA (Opsional)</label>
                      <input name="noTelp" type="text" className="w-full border border-gray-300 rounded-xl px-4 py-2 focus:ring-2 focus:ring-blue-500 outline-none text-sm" placeholder="08123456789" />
                    </div>
                  </div>
                </div>
              )}

              <div className="pt-4 flex justify-end gap-3 border-t border-gray-100 mt-6">
                <button type="button" onClick={() => setIsModalOpen(false)} className="px-4 py-2 text-gray-600 font-medium hover:bg-gray-100 rounded-xl">Batal</button>
                <button type="submit" disabled={isLoading} className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white font-medium rounded-xl flex items-center gap-2 shadow-sm">
                  {isLoading ? <Loader2 size={16} className="animate-spin" /> : "Simpan Data"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal Tambah Pembina (Terpisah dari Modal Utama) */}
      {isPembinaModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-gray-900/50 backdrop-blur-sm print:hidden">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-md overflow-hidden animate-in zoom-in-95 duration-200">
            <div className="px-6 py-4 border-b border-gray-100 flex justify-between items-center bg-gray-50">
              <h3 className="text-lg font-bold text-gray-900">Tambah Pembina - {activeEkstraForPembina?.nama}</h3>
              <button onClick={() => setIsPembinaModalOpen(false)} className="text-gray-400 hover:text-gray-600"><X size={20} /></button>
            </div>
            <form onSubmit={handleSavePembina} className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Status Pembina</label>
                <select 
                  name="isInternal" 
                  className="w-full border border-gray-300 rounded-xl px-4 py-2 focus:ring-2 focus:ring-blue-500 outline-none text-sm"
                  onChange={(e) => {
                    const form = e.target.form;
                    if (e.target.value === "true") {
                      form?.querySelector('#guruId-wrap')?.classList.remove('hidden');
                      form?.querySelector('#eksternal-wrap')?.classList.add('hidden');
                    } else {
                      form?.querySelector('#guruId-wrap')?.classList.add('hidden');
                      form?.querySelector('#eksternal-wrap')?.classList.remove('hidden');
                    }
                  }}
                >
                  <option value="true">Guru Sekolah (Internal)</option>
                  <option value="false">Pihak Luar (Eksternal)</option>
                </select>
              </div>
              <div id="guruId-wrap">
                <label className="block text-sm font-medium text-gray-700 mb-1">Pilih Guru</label>
                <select name="guruId" className="w-full border border-gray-300 rounded-xl px-4 py-2 focus:ring-2 focus:ring-blue-500 outline-none text-sm">
                  <option value="">Pilih Guru...</option>
                  {guruList.map(g => <option key={g.id} value={g.id}>{g.nama}</option>)}
                </select>
              </div>
              <div id="eksternal-wrap" className="hidden space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Nama Pembina Luar</label>
                  <input name="namaEksternal" type="text" className="w-full border border-gray-300 rounded-xl px-4 py-2 focus:ring-2 focus:ring-blue-500 outline-none text-sm" placeholder="Nama Lengkap Pembina" />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">No. Telp / WA (Opsional)</label>
                <input name="noTelp" type="text" className="w-full border border-gray-300 rounded-xl px-4 py-2 focus:ring-2 focus:ring-blue-500 outline-none text-sm" placeholder="08123456789" />
              </div>
              <div className="pt-4 flex justify-end gap-3 border-t border-gray-100 mt-6">
                <button type="button" onClick={() => setIsPembinaModalOpen(false)} className="px-4 py-2 text-gray-600 font-medium hover:bg-gray-100 rounded-xl">Batal</button>
                <button type="submit" disabled={isLoading} className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white font-medium rounded-xl flex items-center gap-2 shadow-sm">
                  {isLoading ? <Loader2 size={16} className="animate-spin" /> : "Tambah Pembina"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

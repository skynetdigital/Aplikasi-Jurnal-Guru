"use client";

import { useState, useRef } from "react";
import { useSession } from "next-auth/react";
import { 
  Award, 
  ShieldCheck, 
  Users, 
  FileSpreadsheet, 
  Printer, 
  Plus, 
  FileText, 
  Search, 
  AlertTriangle, 
  CheckCircle2, 
  Clock, 
  Trash2, 
  Loader2,
  Calendar,
  Building,
  Pencil,
  UserCheck,
  Download,
  Upload
} from "lucide-react";
import * as XLSX from "xlsx";
import { KopSurat } from "@/components/KopSurat";
import { getExcelSchoolHeader } from "@/lib/excel-utils";
import { createDispensasiKesiswaan, updateDispensasiKesiswaan, deleteDispensasiKesiswaan } from "@/app/actions/kesiswaan";
import { createGuruPiket, updateGuruPiket, deleteGuruPiket, importGuruPiketFromExcel } from "@/app/actions/piket";
import { toast } from "sonner";

interface KesiswaanClientProps {
  stats: {
    totalSiswa: number;
    tingkatKehadiranPercent: number;
    totalRedFlag: number;
    totalSpBK: number;
  };
  classLeaderboard: any[];
  dispensasiList: any[];
  siswas: any[];
  kelases: any[];
  jurusans: any[];
  gurus: any[];
  guruPiketList?: any[];
  canManagePiket?: boolean;
  canManageDispensasi?: boolean;
  pengaturan: any;
}

export function KesiswaanClient({
  stats,
  classLeaderboard,
  dispensasiList,
  siswas,
  kelases,
  jurusans,
  gurus = [],
  guruPiketList = [],
  canManagePiket = false,
  canManageDispensasi = false,
  pengaturan,
}: KesiswaanClientProps) {
  const { data: session } = useSession();
  const userGuru = gurus.find((g) => g.userId === session?.user?.id || g.nip === session?.user?.username);
  const isCurrentUserGuruPiket = userGuru ? guruPiketList.some((p) => p.guruId === userGuru.id) : false;

  const [activeTab, setActiveTab] = useState<"kedisiplinan" | "dispensasi">("kedisiplinan");
  
  // Modal State Dispensasi
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<any | null>(null);
  const [printSuratItem, setPrintSuratItem] = useState<any | null>(null);
  const [loading, setLoading] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  // Modal State Guru Piket
  const [isModalPiketOpen, setIsModalPiketOpen] = useState(false);
  const [editingPiketItem, setEditingPiketItem] = useState<any | null>(null);

  // Form State Guru Piket
  const [piketHari, setPiketHari] = useState("Senin");
  const [piketGuruId, setPiketGuruId] = useState(gurus[0]?.id || "");
  const [piketJamMulai, setPiketJamMulai] = useState(1);
  const [piketJamSelesai, setPiketJamSelesai] = useState(10);
  const [piketPeran, setPiketPeran] = useState("Piket Guru");
  const [piketLokasi, setPiketLokasi] = useState("Lobi Utama");
  const [piketKeterangan, setPiketKeterangan] = useState("");

  const fileInputRef = useRef<HTMLInputElement>(null);

  // Form State Dispensasi
  const DEFAULT_PEMBUKA = "Dengan hormat, Wakil Kepala Sekolah Bidang Kesiswaan / Tim Piket Kesiswaan memberikan Izin Dispensasi KBM kepada siswa-siswi yang tertera di bawah ini untuk mengikuti kegiatan:";
  const DEFAULT_PENUTUP = "Demikian surat dispensasi ini diterbitkan agar dapat dipergunakan sebagaimana mestinya dan presensi siswa dicatat sebagai DISPENSASI / IZIN RESMI KESISWAAN.";

  const [noSurat, setNoSurat] = useState("");
  const [namaKegiatan, setNamaKegiatan] = useState("");
  const [penyelenggara, setPenyelenggara] = useState("");
  const [tanggalMulai, setTanggalMulai] = useState(new Date().toISOString().slice(0, 10));
  const [tanggalSelesai, setTanggalSelesai] = useState(new Date().toISOString().slice(0, 10));
  const [keterangan, setKeterangan] = useState("");
  const [kalimatPembuka, setKalimatPembuka] = useState(DEFAULT_PEMBUKA);
  const [kalimatPenutup, setKalimatPenutup] = useState(DEFAULT_PENUTUP);
  const [guruPiketId, setGuruPiketId] = useState(gurus[0]?.id || "");
  const [penyetujuId, setPenyetujuId] = useState(gurus[0]?.id || "");
  const [penyetujuJabatan, setPenyetujuJabatan] = useState("Wakil Kepala Sekolah Bidang Kesiswaan");
  const [selectedSiswaIds, setSelectedSiswaIds] = useState<string[]>([]);
  
  // Filter Modal Siswa
  const [filterKelasId, setFilterKelasId] = useState("");
  const [searchSiswa, setSearchSiswa] = useState("");

  const filteredSiswas = siswas.filter((s) => {
    if (filterKelasId && s.kelasId !== filterKelasId) return false;
    if (searchSiswa && !s.nama.toLowerCase().includes(searchSiswa.toLowerCase()) && !s.nisn.includes(searchSiswa)) return false;
    return true;
  });

  // Download Template Excel Import Guru Piket
  const handleDownloadTemplatePiket = () => {
    const headers = [
      ["Hari", "NIP_Guru", "Nama_Guru", "Jam_Mulai", "Jam_Selesai", "Peran_Piket", "Lokasi_Piket", "Keterangan"],
      ["Senin", "198001012005011001", "Drs. Budi Santoso", 1, 5, "Piket Waka Kesiswaan", "Lobi Utama", "Pengawasan Kesiswaan"],
      ["Senin", "198502152010012002", "Siti Rahma S.Pd", 1, 10, "Piket Tim Tatib", "Gerbang Depan", "Pemeriksaan Seragam"],
      ["Selasa", "199003202015011003", "Ahmad Fauzi M.Pd", 6, 10, "Piket Guru", "Lobi Utama", "Piket KBM"],
    ];

    const worksheet = XLSX.utils.aoa_to_sheet(headers);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "Template Guru Piket");
    XLSX.writeFile(workbook, "Template_Import_Guru_Piket.xlsx");
  };

  // Import Excel Guru Piket
  const handleImportExcelPiket = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    const file = files[0];
    const reader = new FileReader();

    reader.onload = async (evt) => {
      try {
        const bstr = evt.target?.result;
        const workbook = XLSX.read(bstr, { type: "array" });
        const wsname = workbook.SheetNames[0];
        const ws = workbook.Sheets[wsname];
        const data: any[] = XLSX.utils.sheet_to_json(ws);

        if (data.length === 0) {
          toast.warning("File Excel kosong atau format tidak sesuai!");
          return;
        }

        setLoading(true);
        const res = await importGuruPiketFromExcel(data);
        setLoading(false);

        if (res.error) {
          toast.error(res.error);
        } else {
          const fail = res.failCount || 0;
          toast.success(`Import Berhasil! ${res.successCount || 0} data Guru Piket ditambahkan. ${fail > 0 ? `(${fail} data dilewati karena NIP/Nama tidak cocok)` : ""}`);
        }
      } catch (err: any) {
        toast.error("Gagal membaca file Excel: " + err.message);
      } finally {
        if (fileInputRef.current) fileInputRef.current.value = "";
      }
    };

    reader.readAsArrayBuffer(file);
  };

  // Handlers Guru Piket CRUD
  const handleOpenCreatePiket = () => {
    setEditingPiketItem(null);
    setPiketHari("Senin");
    setPiketGuruId(gurus[0]?.id || "");
    setPiketJamMulai(1);
    setPiketJamSelesai(10);
    setPiketPeran("Piket Guru");
    setPiketLokasi("Lobi Utama / Piket Depan");
    setPiketKeterangan("");
    setIsModalPiketOpen(true);
  };

  const handleOpenEditPiket = (item: any) => {
    setEditingPiketItem(item);
    setPiketHari(item.hari);
    setPiketGuruId(item.guruId);
    setPiketJamMulai(item.jamMulai || 1);
    setPiketJamSelesai(item.jamSelesai || 10);
    setPiketPeran(item.peranPiket || "Piket Guru");
    setPiketLokasi(item.lokasiPiket || "");
    setPiketKeterangan(item.keterangan || "");
    setIsModalPiketOpen(true);
  };

  const handleSubmitPiket = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!piketGuruId) {
      toast.warning("Harap pilih Guru Piket!");
      return;
    }

    setLoading(true);
    let res;
    if (editingPiketItem) {
      res = await updateGuruPiket(editingPiketItem.id, {
        hari: piketHari,
        guruId: piketGuruId,
        jamMulai: piketJamMulai,
        jamSelesai: piketJamSelesai,
        peranPiket: piketPeran,
        lokasiPiket: piketLokasi,
        keterangan: piketKeterangan,
      });
    } else {
      res = await createGuruPiket({
        hari: piketHari,
        guruId: piketGuruId,
        jamMulai: piketJamMulai,
        jamSelesai: piketJamSelesai,
        peranPiket: piketPeran,
        lokasiPiket: piketLokasi,
        keterangan: piketKeterangan,
      });
    }
    setLoading(false);

    if (res.error) {
      toast.error(res.error);
    } else {
      setIsModalPiketOpen(false);
      toast.success(editingPiketItem ? "Jadwal Guru Piket berhasil diperbarui!" : "Jadwal Guru Piket berhasil ditambahkan!");
    }
  };

  const handleDeletePiket = async (id: string) => {
    if (!confirm("Hapus jadwal Guru Piket ini?")) return;
    setLoading(true);
    const res = await deleteGuruPiket(id);
    setLoading(false);
    if (res.error) toast.error(res.error);
  };

  // Handlers Dispensasi
  const handleOpenCreate = () => {
    setEditingItem(null);
    setNoSurat(`DISP/KES/2026/${Math.floor(100 + Math.random() * 900)}`);
    setNamaKegiatan("");
    setPenyelenggara("");
    setTanggalMulai(new Date().toISOString().slice(0, 10));
    setTanggalSelesai(new Date().toISOString().slice(0, 10));
    setKeterangan("");
    setKalimatPembuka(DEFAULT_PEMBUKA);
    setKalimatPenutup(DEFAULT_PENUTUP);
    setGuruPiketId(gurus[0]?.id || "");
    
    // Auto preset Penyetuju berdasarkan Master Guru Piket hari ini (Prioritas Waka / Tatib)
    const hariIniStr = ["Minggu", "Senin", "Selasa", "Rabu", "Kamis", "Jumat", "Sabtu"][new Date().getDay()];
    const piketHariIni = guruPiketList.filter((p) => p.hari === hariIniStr);
    const piketWakaOrTatib = piketHariIni.find((p) => p.peranPiket?.includes("Waka") || p.peranPiket?.includes("Tatib"));
    
    if (piketWakaOrTatib) {
      setPenyetujuId(piketWakaOrTatib.guruId);
      setPenyetujuJabatan(piketWakaOrTatib.peranPiket?.includes("Tatib") ? "Ketua Tim Ketertiban & Kedisiplinan (Tim Tatib)" : "Wakil Kepala Sekolah Bidang Kesiswaan");
    } else {
      setPenyetujuId(gurus[0]?.id || "");
      setPenyetujuJabatan("Wakil Kepala Sekolah Bidang Kesiswaan");
    }

    setSelectedSiswaIds([]);
    setIsModalOpen(true);
  };

  const handleOpenEdit = (item: any) => {
    setEditingItem(item);
    setNoSurat(item.noSurat);
    setNamaKegiatan(item.namaKegiatan);
    setPenyelenggara(item.penyelenggara || "");
    setTanggalMulai(new Date(item.tanggalMulai).toISOString().slice(0, 10));
    setTanggalSelesai(new Date(item.tanggalSelesai).toISOString().slice(0, 10));
    setKeterangan(item.keterangan || "");
    setKalimatPembuka(item.kalimatPembuka || DEFAULT_PEMBUKA);
    setKalimatPenutup(item.kalimatPenutup || DEFAULT_PENUTUP);
    setGuruPiketId(item.guruPiketId || gurus[0]?.id || "");
    setPenyetujuId(item.penyetujuId || gurus[0]?.id || "");
    setPenyetujuJabatan(item.penyetujuJabatan || "Wakil Kepala Sekolah Bidang Kesiswaan");
    setSelectedSiswaIds(item.siswaIds || []);
    setIsModalOpen(true);
  };

  const handleToggleSiswa = (id: string) => {
    setSelectedSiswaIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleSubmitDispensasi = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!noSurat || !namaKegiatan || selectedSiswaIds.length === 0) {
      toast.warning("Harap lengkapi nomor surat, nama kegiatan, dan pilih minimal 1 siswa!");
      return;
    }

    setLoading(true);
    let res;
    if (editingItem) {
      res = await updateDispensasiKesiswaan(editingItem.id, {
        noSurat,
        namaKegiatan,
        penyelenggara,
        tanggalMulai,
        tanggalSelesai,
        keterangan,
        kalimatPembuka,
        kalimatPenutup,
        guruPiketId,
        penyetujuId,
        penyetujuJabatan,
        siswaIds: selectedSiswaIds,
      });
    } else {
      res = await createDispensasiKesiswaan({
        noSurat,
        namaKegiatan,
        penyelenggara,
        tanggalMulai,
        tanggalSelesai,
        keterangan,
        kalimatPembuka,
        kalimatPenutup,
        guruPiketId,
        penyetujuId,
        penyetujuJabatan,
        siswaIds: selectedSiswaIds,
      });
    }
    setLoading(false);

    if (res.error) {
      toast.error(res.error);
    } else {
      setIsModalOpen(false);
      toast.success(editingItem ? "Surat Dispensasi berhasil diperbarui!" : "Surat Dispensasi Kesiswaan berhasil diterbitkan!");
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Hapus surat dispensasi kesiswaan ini?")) return;
    setIsDeleting(true);
    const res = await deleteDispensasiKesiswaan(id);
    setIsDeleting(false);
    if (res.error) toast.error(res.error);
  };

  // Export Excel Rekapitulasi Kesiswaan
  const handleExportExcel = () => {
    const schoolHeader = getExcelSchoolHeader(pengaturan, "LAPORAN REKAPITULASI KEDISIPLINAN & KESISWAAN");

    const tableHeaders = [["No", "Nama Kelas", "Wali Kelas", "Total Siswa", "Jumlah Hadir", "Jumlah Sakit/Izin", "Jumlah Alpa", "% Tingkat Kehadiran"]];

    const rows = classLeaderboard.map((c, i) => [
      i + 1,
      c.namaKelas,
      c.waliKelas,
      c.totalSiswa,
      c.hadirCount,
      c.sakitIzinCount,
      c.alpaCount,
      `${c.kehadiranPercent}%`,
    ]);

    const worksheetData = [...schoolHeader, ...tableHeaders, ...rows];
    const worksheet = XLSX.utils.aoa_to_sheet(worksheetData);
    
    // Auto adjust column widths
    const maxWidths = [5, 20, 25, 15, 15, 15, 15, 20];
    worksheet["!cols"] = maxWidths.map(w => ({ wch: w }));
    
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "Kedisiplinan Kelas");
    XLSX.writeFile(workbook, `Rekap_Kesiswaan_${new Date().toISOString().slice(0, 10)}.xlsx`);
  };

  const handlePrintPDF = () => {
    window.print();
  };

  // Cari data Guru Piket & Penyetuju terpilih untuk cetak surat
  const printGuruPiket = printSuratItem?.guruPiketId
    ? gurus.find((g) => g.id === printSuratItem.guruPiketId)
    : null;

  const printPenyetuju = printSuratItem?.penyetujuId
    ? gurus.find((g) => g.id === printSuratItem.penyetujuId)
    : null;

  return (
    <div className="space-y-6 animate-in fade-in duration-500 w-full min-w-0 max-w-full overflow-hidden pb-12">
      {/* Hidden File Input for Excel Import Guru Piket */}
      <input
        type="file"
        ref={fileInputRef}
        onChange={handleImportExcelPiket}
        accept=".xlsx, .xls"
        className="hidden"
      />

      {/* Printable Surat Dispensasi Kesiswaan Overlay */}
      {printSuratItem && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-2xl p-6 sm:p-8 max-w-2xl w-full shadow-2xl space-y-6 print:shadow-none print:border-none print:p-0 print:m-0 print:max-w-none">
            {/* Kop Surat Sekolah */}
            <KopSurat pengaturan={pengaturan} showOnScreen={true} />

            <div className="text-center space-y-1">
              <h2 className="text-base font-bold underline uppercase">SURAT DISPENSASI KESISWAAN</h2>
              <p className="text-xs font-semibold text-gray-600">Nomor: {printSuratItem.noSurat}</p>
            </div>

            <div className="text-sm space-y-3 leading-relaxed">
              <p>Kepada Yth,</p>
              <p className="font-bold">Bapak/Ibu Guru Pengampu Mata Pelajaran</p>
              <p>Di Tempat</p>

              <p>Dengan hormat,</p>
              <p>{printSuratItem.kalimatPembuka || DEFAULT_PEMBUKA}</p>

              <div className="bg-blue-50/60 p-4 rounded-xl space-y-1 border border-blue-100 font-medium print:bg-transparent print:border-none print:p-0">
                <div className="grid grid-cols-3">
                  <span className="text-gray-600 print:!text-black">Nama Kegiatan</span>
                  <span className="col-span-2 font-bold text-blue-950 print:!text-black">: {printSuratItem.namaKegiatan}</span>
                </div>
                <div className="grid grid-cols-3">
                  <span className="text-gray-600 print:!text-black">Penyelenggara</span>
                  <span className="col-span-2 print:!text-black">: {printSuratItem.penyelenggara || "-"}</span>
                </div>
                <div className="grid grid-cols-3">
                  <span className="text-gray-600 print:!text-black">Waktu Pelaksanaan</span>
                  <span className="col-span-2 font-bold text-blue-950 print:!text-black">
                    : {new Date(printSuratItem.tanggalMulai).toLocaleDateString("id-ID")} s/d {new Date(printSuratItem.tanggalSelesai).toLocaleDateString("id-ID")}
                  </span>
                </div>
              </div>

              <p className="font-bold pt-2">Daftar Siswa Penerima Dispensasi:</p>
              <div className="border rounded-xl overflow-x-auto print:overflow-visible print:border-none print:rounded-none">
                <table className="w-full text-left text-xs print:border-collapse print:border print:border-black">
                  <thead className="bg-gray-100 text-gray-800 font-bold uppercase print:bg-transparent print:!text-black">
                    <tr>
                      <th className="p-2 border-b print:border print:border-black">No</th>
                      <th className="p-2 border-b print:border print:border-black">NISN</th>
                      <th className="p-2 border-b print:border print:border-black">Nama Siswa</th>
                      <th className="p-2 border-b print:border print:border-black">Kelas</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-200 print:!text-black">
                    {printSuratItem.siswaList.map((s: any, idx: number) => (
                      <tr key={s.id} className="print:border-black">
                        <td className="p-2 font-semibold print:border print:border-black">{idx + 1}</td>
                        <td className="p-2 print:border print:border-black">{s.nisn}</td>
                        <td className="p-2 font-bold print:border print:border-black">{s.nama}</td>
                        <td className="p-2 print:border print:border-black">{s.kelas?.nama || "-"}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <p className="text-xs text-gray-500 italic pt-2 print:!text-black">
                {printSuratItem.kalimatPenutup || DEFAULT_PENUTUP}
              </p>
            </div>

            {/* Tanda Tangan Ganda Dinamis: Guru Piket & Pejabat Penyetuju (Waka / Tim Tatib) */}
            <div className="grid grid-cols-2 pt-6 text-center text-sm font-medium print:!text-black">
              <div>
                <p>Mengetahui / Memeriksa,</p>
                <p className="font-semibold text-xs">Guru Piket Hari Ini</p>
                <div className="h-16"></div>
                <p className="font-bold underline">{printGuruPiket?.nama || "Guru Piket"}</p>
                <p className="text-xs text-gray-500 print:!text-black">NIP: {printGuruPiket?.nip || "-"}</p>
              </div>

              <div>
                <p>Menyetujui,</p>
                <p className="font-semibold text-xs">{printSuratItem.penyetujuJabatan || "Wakil Kepala Sekolah Bidang Kesiswaan"}</p>
                <div className="h-16"></div>
                <p className="font-bold underline">{printPenyetuju?.nama || printSuratItem.wakaKesiswaan || "Pejabat Penyetuju"}</p>
                <p className="text-xs text-gray-500 print:!text-black">NIP: {printPenyetuju?.nip || pengaturan?.nipKepalaSekolah || "-"}</p>
              </div>
            </div>

            {/* Actions */}
            <div className="flex items-center justify-end gap-3 pt-4 border-t border-gray-100 print:hidden">
              <button
                onClick={() => setPrintSuratItem(null)}
                className="px-4 py-2 bg-gray-100 text-gray-700 rounded-xl text-sm font-medium hover:bg-gray-200 transition-colors"
              >
                Tutup
              </button>
              <button
                onClick={() => window.print()}
                className="px-4 py-2 bg-blue-600 text-white rounded-xl text-sm font-medium hover:bg-blue-700 transition-colors flex items-center gap-2 shadow-sm"
              >
                <Printer size={16} />
                Cetak Surat Dispensasi
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Main Page Content (Hidden when printing Surat Dispensasi to prevent double print) */}
      <div className={`space-y-6 ${printSuratItem ? "print:hidden" : ""}`}>
        {/* Printable Kop Surat for Executive Report */}
        <KopSurat pengaturan={pengaturan} />
        <div className="mt-4 text-center hidden print:block">
          <h2 className="text-base font-bold underline uppercase">
            {activeTab === "kedisiplinan" 
              ? "LAPORAN REKAPITULASI KEDISIPLINAN & KESISWAAN" 
              : "BUKU REGISTER SURAT DISPENSASI KESISWAAN"}
          </h2>
        </div>

      {/* Main Header */}
      <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4 print:hidden">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
            <Award className="text-blue-600 dark:text-blue-400" size={28} />
            Kesiswaan & Kedisiplinan Sekolah
          </h1>
          <p className="text-gray-500 dark:text-slate-400 text-sm mt-1">
            Dashboard pengawasan kesiswaan, jadwal guru piket per jam pelajaran, dan penerbitan dispensasi siswa.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 w-full lg:w-auto">
          <button
            onClick={handleExportExcel}
            className="flex-1 sm:flex-none px-4 h-11 bg-emerald-600 hover:bg-emerald-700 text-white rounded-full transition-all shadow-md shadow-emerald-500/20 text-xs font-bold flex items-center justify-center gap-2 active:scale-95 select-none"
          >
            <FileSpreadsheet size={16} />
            Export Excel
          </button>

          <button
            onClick={handlePrintPDF}
            className="flex-1 sm:flex-none px-4 h-11 bg-blue-600 hover:bg-blue-700 text-white rounded-full transition-all shadow-md shadow-blue-500/20 text-xs font-bold flex items-center justify-center gap-2 active:scale-95 select-none"
          >
            <Printer size={16} />
            Cetak PDF
          </button>

          {(isCurrentUserGuruPiket || canManageDispensasi) && (
            <button
              onClick={handleOpenCreate}
              className="w-full sm:w-auto px-5 h-11 bg-indigo-600 hover:bg-indigo-700 text-white rounded-full transition-all shadow-md shadow-indigo-500/20 text-xs font-bold flex items-center justify-center gap-2 active:scale-95 select-none"
            >
              <Plus size={16} />
              Terbitkan Dispensasi
            </button>
          )}
        </div>
      </div>

      {/* Executive Overview Cards (M3 2-cols on mobile, 4-cols on desktop) */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 print:hidden">
        <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-gray-100 dark:border-slate-800 shadow-sm flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-blue-50 dark:bg-blue-950 text-blue-600 dark:text-blue-400 flex items-center justify-center font-bold text-lg">
            {stats.tingkatKehadiranPercent}%
          </div>
          <div>
            <p className="text-xs font-medium text-gray-500 dark:text-slate-400">Tingkat Kehadiran Sekolah</p>
            <h3 className="text-xl font-bold text-gray-900 dark:text-white">Rata-Rata Bulan Ini</h3>
          </div>
        </div>

        <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-gray-100 dark:border-slate-800 shadow-sm flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-rose-50 dark:bg-rose-950 text-rose-600 dark:text-rose-400 flex items-center justify-center">
            <AlertTriangle size={24} />
          </div>
          <div>
            <p className="text-xs font-medium text-gray-500 dark:text-slate-400">Siswa Red-Flag BK</p>
            <h3 className="text-xl font-bold text-rose-600 dark:text-rose-400">{stats.totalRedFlag} Siswa</h3>
          </div>
        </div>

        <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-gray-100 dark:border-slate-800 shadow-sm flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-amber-50 dark:bg-amber-950 text-amber-600 dark:text-amber-400 flex items-center justify-center">
            <UserCheck size={24} />
          </div>
          <div>
            <p className="text-xs font-medium text-gray-500 dark:text-slate-400">Master Guru Piket</p>
            <h3 className="text-xl font-bold text-amber-600 dark:text-amber-400">{guruPiketList.length} Jadwal</h3>
          </div>
        </div>

        <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-gray-100 dark:border-slate-800 shadow-sm flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-emerald-50 dark:bg-emerald-950 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
            <Award size={24} />
          </div>
          <div>
            <p className="text-xs font-medium text-gray-500 dark:text-slate-400">Surat Dispensasi Active</p>
            <h3 className="text-xl font-bold text-emerald-600 dark:text-emerald-400">{dispensasiList.length} Surat</h3>
          </div>
        </div>
      </div>

      {/* Tabs Navigation (M3 Pill Tabs) */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1 print:hidden select-none">
        <button
          onClick={() => setActiveTab("kedisiplinan")}
          className={`px-5 py-2.5 rounded-full text-xs sm:text-sm font-bold transition-all flex items-center gap-2 shrink-0 active:scale-95 ${
            activeTab === "kedisiplinan"
              ? "bg-blue-600 text-white shadow-md shadow-blue-500/25"
              : "bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700"
          }`}
        >
          <ShieldCheck size={16} />
          Kedisiplinan Kelas
        </button>

        <button
          onClick={() => setActiveTab("dispensasi")}
          className={`px-5 py-2.5 rounded-full text-xs sm:text-sm font-bold transition-all flex items-center gap-2 shrink-0 active:scale-95 ${
            activeTab === "dispensasi"
              ? "bg-blue-600 text-white shadow-md shadow-blue-500/25"
              : "bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700"
          }`}
        >
          <Award size={16} />
          Buku Dispensasi
        </button>
      </div>

      {/* TAB 1: KEDISIPLINAN KELAS LEADERBOARD */}
      {activeTab === "kedisiplinan" && (
        <div className="bg-white dark:bg-slate-900 rounded-[28px] border border-slate-200/80 dark:border-slate-800 shadow-sm p-4 sm:p-6 space-y-4 print:border-none print:shadow-none print:p-0 print:bg-transparent">
          <div className="print:hidden">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
              <div>
                <h2 className="text-sm sm:text-base font-bold text-slate-900 dark:text-white">Peringkat Kehadiran & Kedisiplinan Kelas</h2>
                <p className="text-xs text-slate-500 dark:text-slate-400">Peringkat kelas berdasarkan persentase siswa hadir dan jumlah alpa.</p>
              </div>
              {canManagePiket && (
                <button
                  onClick={handleOpenCreatePiket}
                  className="w-full sm:w-auto px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-full text-xs font-bold transition-all shadow-sm flex items-center justify-center gap-2 active:scale-95 touch-target"
                >
                  <Plus size={16} />
                  Tambah Jadwal Piket
                </button>
              )}
            </div>
          </div>

          {/* Mobile Card View (sm:hidden) */}
          <div className="sm:hidden space-y-3 print:hidden">
            {classLeaderboard.map((item, idx) => (
              <div key={item.kelasId} className="p-3.5 bg-slate-50/70 dark:bg-slate-800/40 rounded-2xl border border-slate-200/70 dark:border-slate-800 space-y-2.5">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="w-6 h-6 rounded-full bg-blue-100 text-blue-700 dark:bg-blue-900/40 dark:text-blue-300 text-xs font-bold flex items-center justify-center shrink-0">
                      #{idx + 1}
                    </span>
                    <div>
                      <div className="font-bold text-sm text-slate-900 dark:text-white">{item.namaKelas}</div>
                      <div className="text-[11px] text-slate-500 dark:text-slate-400">Wali: {item.waliKelas}</div>
                    </div>
                  </div>
                  <span className={`px-2.5 py-0.5 rounded-full text-xs font-bold ${
                    item.kehadiranPercent >= 95 ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300" : item.kehadiranPercent >= 85 ? "bg-amber-100 text-amber-700" : "bg-rose-100 text-rose-700"
                  }`}>
                    {item.kehadiranPercent}%
                  </span>
                </div>
                <div className="grid grid-cols-3 gap-1.5 pt-1.5 border-t border-slate-200/50 dark:border-slate-800 text-center text-xs">
                  <div className="bg-white dark:bg-slate-900 p-2 rounded-xl border border-slate-100 dark:border-slate-800">
                    <div className="text-[10px] text-slate-400">Total</div>
                    <div className="font-bold text-slate-700 dark:text-slate-300">{item.totalSiswa}</div>
                  </div>
                  <div className="bg-white dark:bg-slate-900 p-2 rounded-xl border border-slate-100 dark:border-slate-800">
                    <div className="text-[10px] text-amber-500">Sakit/Izin</div>
                    <div className="font-bold text-amber-600">{item.sakitIzinCount}</div>
                  </div>
                  <div className="bg-white dark:bg-slate-900 p-2 rounded-xl border border-slate-100 dark:border-slate-800">
                    <div className="text-[10px] text-rose-500">Alpa</div>
                    <div className="font-bold text-rose-600">{item.alpaCount}</div>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Desktop Table View (hidden sm:block) */}
          <div className="hidden sm:block print:block overflow-x-auto print:overflow-visible">
            <table className="w-full text-left text-sm text-slate-600 dark:text-slate-300 print:!text-black print:border-collapse print:border print:border-black">
              <thead className="bg-slate-50 dark:bg-slate-800/60 text-slate-700 dark:text-slate-200 text-xs uppercase font-semibold print:bg-transparent print:!text-black">
                <tr>
                  <th className="px-5 py-3.5 print:border print:border-black">Peringkat</th>
                  <th className="px-5 py-3.5 print:border print:border-black">Nama Kelas</th>
                  <th className="px-5 py-3.5 print:border print:border-black">Wali Kelas</th>
                  <th className="px-5 py-3.5 text-center print:border print:border-black">Total Siswa</th>
                  <th className="px-5 py-3.5 text-center print:border print:border-black">Sakit / Izin</th>
                  <th className="px-5 py-3.5 text-center print:border print:border-black">Jumlah Alpa</th>
                  <th className="px-5 py-3.5 text-center print:border print:border-black">Tingkat Kehadiran</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800 print:divide-none">
                {classLeaderboard.map((item, idx) => (
                  <tr key={item.kelasId} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/50 transition-colors print:border-black print:bg-transparent">
                    <td className="px-5 py-3.5 font-bold text-slate-900 dark:text-white print:border print:border-black print:!text-black">#{idx + 1}</td>
                    <td className="px-5 py-3.5 font-bold text-blue-600 dark:text-blue-400 print:border print:border-black print:!text-black">{item.namaKelas}</td>
                    <td className="px-5 py-3.5 font-medium print:border print:border-black print:!text-black">{item.waliKelas}</td>
                    <td className="px-5 py-3.5 text-center font-semibold print:border print:border-black print:!text-black">{item.totalSiswa} Siswa</td>
                    <td className="px-5 py-3.5 text-center font-semibold text-amber-600 print:border print:border-black print:!text-black">{item.sakitIzinCount}</td>
                    <td className="px-5 py-3.5 text-center font-semibold text-rose-600 print:border print:border-black print:!text-black">{item.alpaCount}</td>
                    <td className="px-5 py-3.5 text-center font-bold print:border print:border-black print:!text-black">
                      <span className={`px-3 py-1 rounded-full text-xs print:bg-transparent print:!text-black print:p-0 ${
                        item.kehadiranPercent >= 95
                          ? "bg-emerald-100 text-emerald-700"
                          : item.kehadiranPercent >= 85
                          ? "bg-amber-100 text-amber-700"
                          : "bg-rose-100 text-rose-700"
                      }`}>
                        {item.kehadiranPercent}%
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 2: BUKU DISPENSASI KESISWAAN */}
      {activeTab === "dispensasi" && (
        <div className="bg-white dark:bg-slate-900 rounded-[28px] border border-slate-200/80 dark:border-slate-800 shadow-sm p-4 sm:p-6 space-y-4 print:border-none print:shadow-none print:p-0 print:bg-transparent">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 print:hidden">
            <div>
              <h2 className="text-sm sm:text-base font-bold text-slate-900 dark:text-white">Buku Register Surat Dispensasi Kesiswaan</h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">Surat Izin Resmi Kesiswaan untuk Lomba, Ekstrakurikuler, dan Tugas Sekolah.</p>
            </div>
            {(isCurrentUserGuruPiket || canManageDispensasi) && (
              <button
                onClick={handleOpenCreate}
                className="w-full sm:w-auto px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-full text-xs font-bold flex items-center justify-center gap-1.5 active:scale-95 touch-target"
              >
                <Plus size={15} />
                Tambah Dispensasi
              </button>
            )}
          </div>

          {/* Mobile Card View (sm:hidden) */}
          <div className="sm:hidden space-y-3 print:hidden">
            {dispensasiList.length === 0 ? (
              <div className="p-8 text-center text-slate-400 text-xs">
                Belum ada surat dispensasi yang diterbitkan.
              </div>
            ) : (
              dispensasiList.map((item) => (
                <div key={item.id} className="p-3.5 bg-slate-50/70 dark:bg-slate-800/40 rounded-2xl border border-slate-200/70 dark:border-slate-800 space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-bold text-blue-700 dark:text-blue-300 truncate">{item.noSurat}</span>
                    <span className="text-[11px] font-medium text-slate-500 shrink-0">
                      {new Date(item.tanggalMulai).toLocaleDateString("id-ID", { day: "numeric", month: "short" })}
                    </span>
                  </div>
                  <div>
                    <h4 className="font-bold text-sm text-slate-900 dark:text-white">{item.namaKegiatan}</h4>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                      {item.penyelenggara || "Penyelenggara Sekolah"} • {item.siswaList?.length || 0} Siswa
                    </p>
                  </div>
                  <div className="flex items-center justify-between pt-2 border-t border-slate-200/50 dark:border-slate-800">
                    <button
                      onClick={() => setPrintSuratItem(item)}
                      className="px-3 py-1.5 bg-blue-50 text-blue-700 dark:bg-blue-950/40 dark:text-blue-300 rounded-full text-xs font-bold flex items-center gap-1 active:scale-95"
                    >
                      <Printer size={13} /> Cetak
                    </button>
                    {(isCurrentUserGuruPiket || canManageDispensasi) && (
                      <div className="flex items-center gap-1">
                        <button
                          onClick={() => handleOpenEdit(item)}
                          className="p-2 text-slate-500 hover:text-blue-600 rounded-full active:scale-95"
                          aria-label="Edit"
                        >
                          <Pencil size={15} />
                        </button>
                        <button
                          onClick={() => handleDelete(item.id)}
                          disabled={isDeleting}
                          className="p-2 text-slate-500 hover:text-rose-600 rounded-full active:scale-95"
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
                  <th className="px-5 py-3.5 print:border print:border-black">No Surat</th>
                  <th className="px-5 py-3.5 print:border print:border-black">Nama Kegiatan</th>
                  <th className="px-5 py-3.5 print:border print:border-black">Guru Piket Bertugas</th>
                  <th className="px-5 py-3.5 print:border print:border-black">Pejabat Penyetuju</th>
                  <th className="px-5 py-3.5 print:border print:border-black">Waktu Pelaksanaan</th>
                  <th className="px-5 py-3.5 text-center print:border print:border-black">Jumlah Siswa</th>
                  <th className="px-5 py-3.5 text-center print:hidden">Cetak</th>
                  <th className="px-5 py-3.5 text-center print:hidden">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800 print:divide-none">
                {dispensasiList.length === 0 ? (
                  <tr>
                    <td colSpan={8} className="px-6 py-8 text-center text-slate-400 print:border print:border-black print:!text-black">
                      Belum ada surat dispensasi yang diterbitkan.
                    </td>
                  </tr>
                ) : (
                  dispensasiList.map((item) => (
                    <tr key={item.id} className="hover:bg-slate-50/50 transition-colors print:border-black print:bg-transparent">
                      <td className="px-5 py-3.5 font-bold text-blue-700 dark:text-blue-300 print:border print:border-black print:!text-black">{item.noSurat}</td>
                      <td className="px-5 py-3.5 font-bold text-slate-900 dark:text-white print:border print:border-black print:!text-black">{item.namaKegiatan}</td>
                      <td className="px-5 py-3.5 text-xs font-semibold text-slate-700 dark:text-slate-300 print:border print:border-black print:!text-black">
                        {item.guruPiket?.nama || "Guru Piket Terjadwal"}
                      </td>
                      <td className="px-5 py-3.5 text-xs print:border print:border-black">
                        <div className="font-bold text-slate-900 dark:text-white print:!text-black">{item.penyetuju?.nama || item.wakaKesiswaan || "Waka Kesiswaan"}</div>
                        <div className="text-slate-400 text-[11px] print:!text-black">{item.penyetujuJabatan || "Waka Kesiswaan"}</div>
                      </td>
                      <td className="px-5 py-3.5 text-xs font-medium print:border print:border-black print:!text-black">
                        {new Date(item.tanggalMulai).toLocaleDateString("id-ID")} s/d {new Date(item.tanggalSelesai).toLocaleDateString("id-ID")}
                      </td>
                      <td className="px-5 py-3.5 text-center font-bold text-blue-600 print:border print:border-black print:!text-black">
                        {item.siswaList.length} Siswa
                      </td>
                      <td className="px-5 py-3.5 text-center print:hidden">
                        <button
                          onClick={() => setPrintSuratItem(item)}
                          className="px-3 py-1 bg-blue-50 border border-blue-200 text-blue-700 rounded-lg text-xs font-semibold hover:bg-blue-100 transition-colors inline-flex items-center gap-1"
                        >
                          <Printer size={13} />
                          Cetak Surat
                        </button>
                      </td>
                      <td className="px-5 py-3.5 text-center print:hidden">
                        <div className="flex items-center justify-center gap-1">
                          {(isCurrentUserGuruPiket || canManageDispensasi) && (
                            <>
                              <button
                                onClick={() => handleOpenEdit(item)}
                                className="p-1.5 text-slate-400 hover:text-blue-600 rounded-lg transition-colors"
                                title="Edit Surat Dispensasi"
                                aria-label="Edit Surat Dispensasi"
                              >
                                <Pencil size={15} />
                              </button>
                              <button
                                onClick={() => handleDelete(item.id)}
                                disabled={isDeleting}
                                className="p-1.5 text-slate-400 hover:text-rose-600 rounded-lg transition-colors disabled:opacity-50"
                                title="Hapus Surat Dispensasi"
                                aria-label="Hapus Surat Dispensasi"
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
      )}
      </div>

      {/* Modal Form Terbit / Edit Surat Dispensasi Kesiswaan */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 rounded-2xl p-6 max-w-xl w-full shadow-2xl space-y-4 max-h-[90vh] overflow-y-auto">
            <h3 className="text-lg font-bold text-gray-900 dark:text-white">
              {editingItem ? "Edit Surat Dispensasi Kesiswaan" : "Terbitkan Surat Dispensasi Kesiswaan Baru"}
            </h3>

            <form onSubmit={handleSubmitDispensasi} className="space-y-3">
              <div>
                <label className="block text-xs font-semibold text-gray-700 dark:text-slate-300 mb-1">Nomor Surat Dispensasi</label>
                <input
                  type="text"
                  required
                  value={noSurat}
                  onChange={(e) => setNoSurat(e.target.value)}
                  className="w-full px-3.5 py-2 bg-gray-50 dark:bg-slate-800 border border-gray-200 rounded-xl text-sm font-semibold"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-700 dark:text-slate-300 mb-1">Nama Lomba / Kegiatan Kesiswaan</label>
                <input
                  type="text"
                  required
                  placeholder="Misal: Lomba O2SN Atletik Tingkat Provinsi"
                  value={namaKegiatan}
                  onChange={(e) => setNamaKegiatan(e.target.value)}
                  className="w-full px-3.5 py-2 bg-gray-50 dark:bg-slate-800 border border-gray-200 rounded-xl text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-700 dark:text-slate-300 mb-1">Penyelenggara Kegiatan</label>
                <input
                  type="text"
                  placeholder="Misal: Dinas Pendidikan & Kebudayaan"
                  value={penyelenggara}
                  onChange={(e) => setPenyelenggara(e.target.value)}
                  className="w-full px-3.5 py-2 bg-gray-50 dark:bg-slate-800 border border-gray-200 rounded-xl text-sm"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-gray-700 dark:text-slate-300 mb-1">Guru Piket Pelaksana (Tanda Tangan Kiri)</label>
                  <select
                    value={guruPiketId}
                    onChange={(e) => setGuruPiketId(e.target.value)}
                    className="w-full px-3.5 py-2 bg-gray-50 dark:bg-slate-800 border border-gray-200 rounded-xl text-xs font-bold"
                  >
                    {gurus.map((g) => (
                      <option key={g.id} value={g.id}>
                        {g.nama} ({g.nip})
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-gray-700 dark:text-slate-300 mb-1">Pejabat Penyetuju (Tanda Tangan Kanan)</label>
                  <select
                    value={penyetujuId}
                    onChange={(e) => setPenyetujuId(e.target.value)}
                    className="w-full px-3.5 py-2 bg-gray-50 dark:bg-slate-800 border border-gray-200 rounded-xl text-xs font-bold"
                  >
                    {gurus.map((g) => (
                      <option key={g.id} value={g.id}>
                        {g.nama} ({g.nip})
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-700 dark:text-slate-300 mb-1">Jabatan Pejabat Penyetuju (Kanan)</label>
                <select
                  value={penyetujuJabatan}
                  onChange={(e) => setPenyetujuJabatan(e.target.value)}
                  className="w-full px-3.5 py-2 bg-gray-50 dark:bg-slate-800 border border-gray-200 rounded-xl text-xs font-bold mb-1"
                >
                  <option value="Wakil Kepala Sekolah Bidang Kesiswaan">Wakil Kepala Sekolah Bidang Kesiswaan</option>
                  <option value="Ketua Tim Ketertiban & Kedisiplinan (Tim Tatib)">Ketua Tim Ketertiban & Kedisiplinan (Tim Tatib)</option>
                  <option value="Koordinator Guru Piket Kesiswaan">Koordinator Guru Piket Kesiswaan</option>
                  <option value="Guru Piket Utama Kesiswaan">Guru Piket Utama Kesiswaan</option>
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-gray-700 dark:text-slate-300 mb-1">Tanggal Mulai</label>
                  <input
                    type="date"
                    required
                    value={tanggalMulai}
                    onChange={(e) => setTanggalMulai(e.target.value)}
                    className="w-full px-3.5 py-2 bg-gray-50 dark:bg-slate-800 border border-gray-200 rounded-xl text-sm"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-gray-700 dark:text-slate-300 mb-1">Tanggal Selesai</label>
                  <input
                    type="date"
                    required
                    value={tanggalSelesai}
                    onChange={(e) => setTanggalSelesai(e.target.value)}
                    className="w-full px-3.5 py-2 bg-gray-50 dark:bg-slate-800 border border-gray-200 rounded-xl text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-700 dark:text-slate-300 mb-1">
                  Redaksi Kalimat Pembuka Surat
                </label>
                <textarea
                  rows={2}
                  value={kalimatPembuka}
                  onChange={(e) => setKalimatPembuka(e.target.value)}
                  className="w-full px-3.5 py-2 bg-gray-50 dark:bg-slate-800 border border-gray-200 rounded-xl text-xs leading-relaxed"
                  placeholder="Ketik kalimat pembuka surat dispensasi..."
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-700 dark:text-slate-300 mb-1">
                  Redaksi Kalimat Penutup Surat
                </label>
                <textarea
                  rows={2}
                  value={kalimatPenutup}
                  onChange={(e) => setKalimatPenutup(e.target.value)}
                  className="w-full px-3.5 py-2 bg-gray-50 dark:bg-slate-800 border border-gray-200 rounded-xl text-xs leading-relaxed"
                  placeholder="Ketik kalimat penutup surat dispensasi..."
                />
              </div>

              {/* Panel Pilih Siswa (Multiselect dengan Filter) */}
              <div className="p-3 bg-gray-50 dark:bg-slate-800 rounded-xl border border-gray-200 dark:border-slate-700 space-y-2">
                <label className="block text-xs font-bold text-gray-900 dark:text-white">
                  Pilih Siswa Penerima Dispensasi ({selectedSiswaIds.length} Siswa Dipilih)
                </label>

                <div className="grid grid-cols-2 gap-2">
                  <select
                    value={filterKelasId}
                    onChange={(e) => setFilterKelasId(e.target.value)}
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
                    value={searchSiswa}
                    onChange={(e) => setSearchSiswa(e.target.value)}
                    className="px-2.5 py-1.5 bg-white dark:bg-slate-900 border rounded-lg text-xs"
                  />
                </div>

                <div className="max-h-40 overflow-y-auto space-y-1 pt-1">
                  {filteredSiswas.map((s) => {
                    const isChecked = selectedSiswaIds.includes(s.id);
                    return (
                      <label
                        key={s.id}
                        onClick={() => handleToggleSiswa(s.id)}
                        className={`flex items-center justify-between p-2 rounded-lg text-xs cursor-pointer border transition-colors ${
                          isChecked
                            ? "bg-blue-50 border-blue-300 font-bold text-blue-900"
                            : "bg-white dark:bg-slate-900 border-gray-200 text-gray-700 dark:text-slate-300"
                        }`}
                      >
                        <span>{s.nama} ({s.kelas?.nama || "-"})</span>
                        <input
                          type="checkbox"
                          checked={isChecked}
                          onChange={() => {}}
                          className="w-4 h-4 text-blue-600 rounded"
                        />
                      </label>
                    );
                  })}
                </div>
              </div>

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
                  Simpan Surat Dispensasi
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal Form CRUD Guru Piket */}
      {isModalPiketOpen && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 rounded-2xl p-6 max-w-md w-full shadow-2xl space-y-4">
            <h3 className="text-lg font-bold text-gray-900 dark:text-white flex items-center gap-2">
              <UserCheck className="text-blue-600" size={20} />
              {editingPiketItem ? "Edit Jadwal Guru Piket" : "Tambah Jadwal Guru Piket Baru"}
            </h3>

            <form onSubmit={handleSubmitPiket} className="space-y-3">
              <div>
                <label className="block text-xs font-semibold text-gray-700 dark:text-slate-300 mb-1">Hari Piket</label>
                <select
                  value={piketHari}
                  onChange={(e) => setPiketHari(e.target.value)}
                  className="w-full px-3.5 py-2 bg-gray-50 dark:bg-slate-800 border border-gray-200 rounded-xl text-sm font-bold"
                >
                  <option value="Senin">Senin</option>
                  <option value="Selasa">Selasa</option>
                  <option value="Rabu">Rabu</option>
                  <option value="Kamis">Kamis</option>
                  <option value="Jumat">Jumat</option>
                  <option value="Sabtu">Sabtu</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-700 dark:text-slate-300 mb-1">Pilih Guru Piket</label>
                <select
                  required
                  value={piketGuruId}
                  onChange={(e) => setPiketGuruId(e.target.value)}
                  className="w-full px-3.5 py-2 bg-gray-50 dark:bg-slate-800 border border-gray-200 rounded-xl text-sm font-bold"
                >
                  {gurus.map((g) => (
                    <option key={g.id} value={g.id}>
                      {g.nama} ({g.nip})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-700 dark:text-slate-300 mb-1">Peran / Jabatan Piket</label>
                <select
                  value={piketPeran}
                  onChange={(e) => setPiketPeran(e.target.value)}
                  className="w-full px-3.5 py-2 bg-gray-50 dark:bg-slate-800 border border-gray-200 rounded-xl text-sm font-bold"
                >
                  <option value="Piket Waka Kesiswaan">Piket Waka Kesiswaan</option>
                  <option value="Piket Tim Tatib">Piket Tim Tatib / Ketertiban</option>
                  <option value="Piket Guru">Piket Guru Pengampu</option>
                  <option value="Koordinator Piket">Koordinator Piket</option>
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-gray-700 dark:text-slate-300 mb-1">Jam Ke (Mulai)</label>
                  <input
                    type="number"
                    min="1"
                    max="12"
                    required
                    value={piketJamMulai}
                    onChange={(e) => setPiketJamMulai(Number(e.target.value))}
                    className="w-full px-3.5 py-2 bg-gray-50 dark:bg-slate-800 border border-gray-200 rounded-xl text-sm font-bold"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-gray-700 dark:text-slate-300 mb-1">Jam Ke (Selesai)</label>
                  <input
                    type="number"
                    min="1"
                    max="12"
                    required
                    value={piketJamSelesai}
                    onChange={(e) => setPiketJamSelesai(Number(e.target.value))}
                    className="w-full px-3.5 py-2 bg-gray-50 dark:bg-slate-800 border border-gray-200 rounded-xl text-sm font-bold"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-700 dark:text-slate-300 mb-1">Lokasi Piket / Pos Jaga</label>
                <input
                  type="text"
                  placeholder="Misal: Lobi Utama / Gerbang Depan"
                  value={piketLokasi}
                  onChange={(e) => setPiketLokasi(e.target.value)}
                  className="w-full px-3.5 py-2 bg-gray-50 dark:bg-slate-800 border border-gray-200 rounded-xl text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-700 dark:text-slate-300 mb-1">Keterangan Opsional</label>
                <input
                  type="text"
                  placeholder="Misal: Bertugas di lobi utama jam ke 1 - 4"
                  value={piketKeterangan}
                  onChange={(e) => setPiketKeterangan(e.target.value)}
                  className="w-full px-3.5 py-2 bg-gray-50 dark:bg-slate-800 border border-gray-200 rounded-xl text-sm"
                />
              </div>

              <div className="pt-3 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsModalPiketOpen(false)}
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
                  Simpan Guru Piket
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

"use client";

import { useState, useRef } from "react";
import { useSession } from "next-auth/react";
import { 
  Plus, 
  Calendar, 
  Clock, 
  BookOpen, 
  Users, 
  User, 
  Trash2, 
  Loader2, 
  Pencil, 
  X,
  UserCheck,
  Award,
  Download,
  Upload,
  Printer,
  FileSpreadsheet,
  CheckCircle2,
  ShieldCheck
} from "lucide-react";
import * as XLSX from "xlsx";
import { KopSurat } from "@/components/KopSurat";
import { createJadwal, updateJadwal, deleteJadwal } from "@/app/actions/jadwal";
import { createGuruPiket, updateGuruPiket, deleteGuruPiket, importGuruPiketFromExcel } from "@/app/actions/piket";
import { createDispensasiKesiswaan, updateDispensasiKesiswaan, deleteDispensasiKesiswaan } from "@/app/actions/kesiswaan";
import { JadwalExcelActions } from "@/components/JadwalExcelActions";
import { toast } from "sonner";

interface JadwalClientProps {
  jadwals: any[];
  kelases: any[];
  gurus: any[];
  mapels: any[];
  jamPelajarans?: any[];
  guruPiketList?: any[];
  siswas?: any[];
  dispensasiList?: any[];
  pengaturan?: any;
}

export function JadwalClient({
  jadwals,
  kelases,
  gurus,
  mapels,
  jamPelajarans = [],
  guruPiketList = [],
  siswas = [],
  dispensasiList = [],
  pengaturan,
}: JadwalClientProps) {
  const { data: session } = useSession();
  const [mainTab, setMainTab] = useState<"kbm" | "piket">("kbm");
  const [activeTab, setActiveTab] = useState<"kelas" | "guru">("kelas");
  const [selectedKelas, setSelectedKelas] = useState(kelases[0]?.id || "");
  const [selectedGuru, setSelectedGuru] = useState(gurus[0]?.id || "");

  const [isAdding, setIsAdding] = useState(false);
  const [editItem, setEditItem] = useState<any | null>(null);
  const [loading, setLoading] = useState(false);

  // Modal State Guru Piket
  const [isModalPiketOpen, setIsModalPiketOpen] = useState(false);
  const [editingPiketItem, setEditingPiketItem] = useState<any | null>(null);

  // Modal State Dispensasi
  const [isModalDispensasiOpen, setIsModalDispensasiOpen] = useState(false);
  const [editingDispensasiItem, setEditingDispensasiItem] = useState<any | null>(null);
  const [printSuratItem, setPrintSuratItem] = useState<any | null>(null);

  // Form State KBM
  const [form, setForm] = useState({
    hari: "Senin",
    jamMulai: "07:00",
    jamSelesai: "07:45",
    kelasId: kelases[0]?.id || "",
    guruId: gurus[0]?.id || "",
    mapelId: mapels[0]?.id || "",
  });

  const [editForm, setEditForm] = useState({
    hari: "Senin",
    jamMulai: "07:00",
    jamSelesai: "07:45",
    kelasId: "",
    guruId: "",
    mapelId: "",
  });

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
  const [dispensasiGuruPiketId, setDispensasiGuruPiketId] = useState(gurus[0]?.id || "");
  const [penyetujuId, setPenyetujuId] = useState(gurus[0]?.id || "");
  const [penyetujuJabatan, setPenyetujuJabatan] = useState("Wakil Kepala Sekolah Bidang Kesiswaan");
  const [selectedSiswaIds, setSelectedSiswaIds] = useState<string[]>([]);
  
  // Filter Modal Siswa
  const [filterKelasId, setFilterKelasId] = useState("");
  const [searchSiswa, setSearchSiswa] = useState("");

  const HARI_LIST = ["Senin", "Selasa", "Rabu", "Kamis", "Jumat", "Sabtu"];

  const filteredJadwals = jadwals.filter((j) => {
    if (activeTab === "kelas") return j.kelasId === selectedKelas;
    return j.guruId === selectedGuru;
  });

  const filteredSiswas = siswas.filter((s) => {
    if (filterKelasId && s.kelasId !== filterKelasId) return false;
    if (searchSiswa && !s.nama.toLowerCase().includes(searchSiswa.toLowerCase()) && !s.nisn.includes(searchSiswa)) return false;
    return true;
  });

  // Check apakah user saat ini adalah Guru Piket
  const userGuru = gurus.find((g) => g.userId === session?.user?.id || g.nip === session?.user?.username);
  const isCurrentUserGuruPiket = userGuru ? guruPiketList.some((p) => p.guruId === userGuru.id) : false;
  
  // Akses Penuh KBM & Piket khusus: ADMIN, KEPALA_SEKOLAH, dan WAKA_KURIKULUM
  const isWakaKurikulum = session?.user?.role === "WAKA_KURIKULUM" || 
    (session?.user?.role === "WAKIL_KEPALA_SEKOLAH" && 
     (session?.user?.name?.toLowerCase().includes("kurikulum") || session?.user?.username?.toLowerCase().includes("kurikulum")));

  const canManageJadwal = session?.user?.role === "ADMIN" || session?.user?.role === "KEPALA_SEKOLAH" || isWakaKurikulum;
  const canManageGuruPiket = canManageJadwal;

  // Handlers KBM
  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    const formData = new FormData();
    Object.entries(form).forEach(([k, v]) => formData.append(k, v));

    const res = await createJadwal(formData);
    setLoading(false);

    if (res.error) {
      toast.error(res.error);
    } else {
      setIsAdding(false);
    }
  };

  const handleUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editItem) return;
    setLoading(true);
    const formData = new FormData();
    Object.entries(editForm).forEach(([k, v]) => formData.append(k, v));

    const res = await updateJadwal(editItem.id, formData);
    setLoading(false);

    if (res.error) {
      toast.error(res.error);
    } else {
      setEditItem(null);
    }
  };

  const handleDelete = async (id: string) => {
    if (confirm("Hapus jadwal ini?")) {
      const res = await deleteJadwal(id);
      if (res.error) toast.error(res.error);
    }
  };

  // Download Template Excel Import Guru Piket
  const handleDownloadTemplatePiket = () => {
    const headers = [
      ["Hari", "NIP_Guru", "Nama_Guru", "Jam_Mulai", "Jam_Selesai", "Peran_Piket", "Lokasi_Piket", "Keterangan"],
      ["Senin", "198001012005011001", "Drs. Budi Santoso", 1, 5, "Piket Waka Kesiswaan", "Lobi Utama", "Pengawasan Kesiswaan"],
      ["Senin", "198502152010012002", "Siti Rahma S.Pd", 1, 10, "Piket Tim Tatib", "Gerbang Depan", "Pemeriksaan Seragam"],
      ["Selasa", "199003202015011003", "Ahmad Fauzi M.Pd", 6, 10, "Piket Guru", "Lobi Utama", "Piket KBM"],
    ];

    const worksheet = XLSX.utils.aoa_to_sheet(headers);
    
    // Auto adjust column widths
    const maxWidths = [10, 20, 25, 10, 10, 25, 20, 30];
    worksheet["!cols"] = maxWidths.map(w => ({ wch: w }));
    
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

  // Handlers Dispensasi Guru Piket
  const handleOpenCreateDispensasi = () => {
    setEditingDispensasiItem(null);
    setNoSurat(`DISP/PIKET/2026/${Math.floor(100 + Math.random() * 900)}`);
    setNamaKegiatan("");
    setPenyelenggara("");
    setTanggalMulai(new Date().toISOString().slice(0, 10));
    setTanggalSelesai(new Date().toISOString().slice(0, 10));
    setKeterangan("");
    setKalimatPembuka(DEFAULT_PEMBUKA);
    setKalimatPenutup(DEFAULT_PENUTUP);
    setDispensasiGuruPiketId(userGuru?.id || gurus[0]?.id || "");
    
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
    setIsModalDispensasiOpen(true);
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
    if (editingDispensasiItem) {
      res = await updateDispensasiKesiswaan(editingDispensasiItem.id, {
        noSurat,
        namaKegiatan,
        penyelenggara,
        tanggalMulai,
        tanggalSelesai,
        keterangan,
        kalimatPembuka,
        kalimatPenutup,
        guruPiketId: dispensasiGuruPiketId,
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
        guruPiketId: dispensasiGuruPiketId,
        penyetujuId,
        penyetujuJabatan,
        siswaIds: selectedSiswaIds,
      });
    }
    setLoading(false);

    if (res.error) {
      toast.error(res.error);
    } else {
      setIsModalDispensasiOpen(false);
      toast.success(editingDispensasiItem ? "Surat Dispensasi berhasil diperbarui!" : "Surat Dispensasi Kesiswaan berhasil diterbitkan!");
    }
  };

  // Cari data Guru Piket & Penyetuju untuk cetak surat
  const printGuruPiket = printSuratItem?.guruPiketId
    ? gurus.find((g) => g.id === printSuratItem.guruPiketId)
    : null;

  const printPenyetuju = printSuratItem?.penyetujuId
    ? gurus.find((g) => g.id === printSuratItem.penyetujuId)
    : null;

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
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
                      <tr key={s.id}>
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

      {/* Main Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 print:hidden">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
            <Calendar className="text-blue-600 dark:text-blue-400" size={28} />
            Jadwal Pelajaran & Guru Piket
          </h1>
          <p className="text-gray-500 dark:text-slate-400 text-sm mt-1">
            Kelola dan lihat jadwal pelajaran KBM serta jadwal Guru Piket harian sekolah.
          </p>
        </div>

        {mainTab === "kbm" && canManageJadwal && (
          <div className="flex items-center gap-3 w-full sm:w-auto">
            <JadwalExcelActions />
            <button
              onClick={() => setIsAdding(true)}
              className="px-4 py-2 bg-blue-600 text-white rounded-xl hover:bg-blue-700 transition-colors text-sm font-medium flex items-center justify-center gap-2 shadow-sm"
            >
              <Plus size={18} />
              Tambah Jadwal KBM
            </button>
          </div>
        )}
      </div>

      {/* Main Tabs Navigation */}
      <div className="flex items-center gap-2 border-b border-gray-200 dark:border-slate-800 pb-2 print:hidden">
        <button
          onClick={() => setMainTab("kbm")}
          className={`px-4 py-2 rounded-xl text-sm font-bold transition-all flex items-center gap-2 ${
            mainTab === "kbm"
              ? "bg-blue-600 text-white shadow-sm"
              : "bg-gray-100 dark:bg-slate-800 text-gray-600 dark:text-slate-300 hover:bg-gray-200"
          }`}
        >
          <BookOpen size={16} />
          Jadwal Pelajaran
        </button>

        <button
          onClick={() => setMainTab("piket")}
          className={`px-4 py-2 rounded-xl text-sm font-bold transition-all flex items-center gap-2 ${
            mainTab === "piket"
              ? "bg-blue-600 text-white shadow-sm"
              : "bg-gray-100 dark:bg-slate-800 text-gray-600 dark:text-slate-300 hover:bg-gray-200"
          }`}
        >
          <UserCheck size={16} />
          Jadwal Guru Piket
        </button>
      </div>

      {/* SECTION 1: JADWAL PELAJARAN KBM */}
      {mainTab === "kbm" && (
        <div className="space-y-6">
          {/* Controls Header */}
          <div className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-gray-100 dark:border-slate-800 shadow-sm flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-2 bg-gray-100 dark:bg-slate-800 p-1 rounded-xl w-full sm:w-auto">
              <button
                onClick={() => setActiveTab("kelas")}
                className={`flex-1 sm:flex-initial px-4 py-2 rounded-lg text-sm font-medium transition-colors flex items-center justify-center gap-2 ${
                  activeTab === "kelas"
                    ? "bg-white dark:bg-slate-900 text-gray-900 dark:text-white shadow-sm"
                    : "text-gray-500 dark:text-slate-400 hover:text-gray-900"
                }`}
              >
                <Users size={16} />
                Per Kelas
              </button>
              <button
                onClick={() => setActiveTab("guru")}
                className={`flex-1 sm:flex-initial px-4 py-2 rounded-lg text-sm font-medium transition-colors flex items-center justify-center gap-2 ${
                  activeTab === "guru"
                    ? "bg-white dark:bg-slate-900 text-gray-900 dark:text-white shadow-sm"
                    : "text-gray-500 dark:text-slate-400 hover:text-gray-900"
                }`}
              >
                <User size={16} />
                Per Guru
              </button>
            </div>

            <div className="flex items-center gap-3 w-full sm:w-auto">
              {activeTab === "kelas" ? (
                <select
                  value={selectedKelas}
                  onChange={(e) => setSelectedKelas(e.target.value)}
                  className="w-full sm:w-64 px-4 py-2 bg-gray-50 dark:bg-slate-800 border border-gray-200 dark:border-slate-700 rounded-xl text-sm font-medium"
                >
                  {kelases.map((k) => (
                    <option key={k.id} value={k.id}>
                      Kelas {k.nama}
                    </option>
                  ))}
                </select>
              ) : (
                <select
                  value={selectedGuru}
                  onChange={(e) => setSelectedGuru(e.target.value)}
                  className="w-full sm:w-64 px-4 py-2 bg-gray-50 dark:bg-slate-800 border border-gray-200 dark:border-slate-700 rounded-xl text-sm font-medium"
                >
                  {gurus.map((g) => (
                    <option key={g.id} value={g.id}>
                      {g.nama} ({g.nip})
                    </option>
                  ))}
                </select>
              )}
            </div>
          </div>

          {/* Schedule Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {HARI_LIST.map((hari) => {
              const hariJadwals = filteredJadwals.filter((j) => j.hari === hari);
              return (
                <div key={hari} className="bg-white dark:bg-slate-900 rounded-2xl border border-gray-100 dark:border-slate-800 shadow-sm overflow-hidden">
                  <div className="bg-gradient-to-r from-blue-500 to-blue-600 px-5 py-3 text-white flex items-center justify-between">
                    <h3 className="font-bold flex items-center gap-2">
                      <Calendar size={18} />
                      {hari}
                    </h3>
                    <span className="text-xs bg-blue-400/40 px-2 py-0.5 rounded-md font-medium">
                      {hariJadwals.length} Mapel
                    </span>
                  </div>

                  <div className="p-4 space-y-3">
                    {hariJadwals.length === 0 ? (
                      <div className="text-center py-6 text-gray-400 text-xs italic">Tidak ada jadwal KBM</div>
                    ) : (
                      hariJadwals.map((item) => (
                        <div
                          key={item.id}
                          className="p-3.5 bg-gray-50 dark:bg-slate-800/50 rounded-xl border border-gray-100 dark:border-slate-800 hover:border-blue-200 transition-colors relative group"
                        >
                          <div className="flex items-center justify-between mb-1">
                            <span className="text-xs font-bold text-blue-600 dark:text-blue-400 flex items-center gap-1">
                              <Clock size={12} />
                              {item.jamMulai} - {item.jamSelesai}
                            </span>
                            {canManageJadwal && (
                              <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                                <button
                                  onClick={() => {
                                    setEditItem(item);
                                    setEditForm({
                                      hari: item.hari,
                                      jamMulai: item.jamMulai,
                                      jamSelesai: item.jamSelesai,
                                      kelasId: item.kelasId,
                                      guruId: item.guruId,
                                      mapelId: item.mapelId,
                                    });
                                  }}
                                  className="p-1 text-gray-400 hover:text-blue-600 rounded"
                                >
                                  <Pencil size={14} />
                                </button>
                                <button
                                  onClick={() => handleDelete(item.id)}
                                  className="p-1 text-gray-400 hover:text-rose-600 rounded"
                                >
                                  <Trash2 size={14} />
                                </button>
                              </div>
                            )}
                          </div>

                          <h4 className="font-bold text-gray-900 dark:text-white text-sm">
                            {item.mapel?.nama}
                          </h4>

                          <div className="mt-2 pt-2 border-t border-gray-200/60 dark:border-slate-700/60 flex items-center justify-between text-xs text-gray-500 dark:text-slate-400">
                            {activeTab === "kelas" ? (
                              <span className="font-medium">{item.guru?.nama}</span>
                            ) : (
                              <span className="font-bold text-blue-600 dark:text-blue-400">Kelas {item.kelas?.nama}</span>
                            )}
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* SECTION 2: MASTER & JADWAL GURU PIKET */}
      {mainTab === "piket" && (
        <div className="space-y-6">
          {/* Status & Banner Akses Guru Piket */}
          <div className="bg-gradient-to-r from-blue-900 via-blue-800 to-blue-950 p-6 rounded-2xl text-white shadow-lg flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <span className="px-3 py-1 bg-amber-400 text-slate-950 text-xs font-black rounded-full uppercase tracking-wider">
                  Hak Akses Guru Piket
                </span>
                {isCurrentUserGuruPiket && (
                  <span className="px-3 py-1 bg-sky-500 text-white text-xs font-bold rounded-full flex items-center gap-1">
                    <CheckCircle2 size={13} />
                    Anda Terjadwal Guru Piket
                  </span>
                )}
              </div>
              <h2 className="text-xl font-bold">Jadwal & Tugas Guru Piket Harian Sekolah</h2>
              <p className="text-xs text-blue-200">
                Guru yang bertugas sebagai Guru Piket dapat menerbitkan & mencetak Surat Dispensasi Siswa secara langsung.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5 w-full md:w-auto">
              <button
                onClick={handleOpenCreateDispensasi}
                className="px-4 py-2.5 bg-sky-500 hover:bg-emerald-600 text-white rounded-xl text-xs font-bold shadow-md transition-all flex items-center gap-2"
              >
                <Award size={16} />
                Terbitkan Surat Dispensasi Baru
              </button>

              {(session?.user?.role === "ADMIN" || session?.user?.role === "WAKIL_KEPALA_SEKOLAH" || session?.user?.role === "KEPALA_SEKOLAH") && (
                <>
                  <button
                    onClick={handleDownloadTemplatePiket}
                    className="px-3 py-2 bg-blue-800/80 hover:bg-blue-700 text-white rounded-xl text-xs font-semibold flex items-center gap-1.5"
                  >
                    <Download size={14} />
                    Template Excel
                  </button>

                  <button
                    onClick={() => fileInputRef.current?.click()}
                    className="px-3 py-2 bg-blue-700/80 hover:bg-blue-600 text-white rounded-xl text-xs font-semibold flex items-center gap-1.5"
                  >
                    <Upload size={14} />
                    Import Excel
                  </button>

                  <button
                    onClick={handleOpenCreatePiket}
                    className="px-3.5 py-2 bg-white text-blue-950 hover:bg-blue-50 rounded-xl text-xs font-bold flex items-center gap-1.5 shadow-sm"
                  >
                    <Plus size={14} />
                    Tambah Piket
                  </button>
                </>
              )}
            </div>
          </div>

          {/* Master Table Guru Piket */}
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-gray-100 dark:border-slate-800 shadow-sm p-6 space-y-4">
            <div className="flex justify-between items-center">
              <div>
                <h3 className="text-base font-bold text-gray-900 dark:text-white">Daftar Guru Piket Terjadwal</h3>
                <p className="text-xs text-gray-500">Terdiri atas Waka Kesiswaan, Tim Tatib, dan Guru Pengampu per Jam Pelajaran.</p>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm text-gray-600 dark:text-slate-300">
                <thead className="bg-gray-50 dark:bg-slate-800 text-gray-700 dark:text-slate-200 text-xs uppercase font-semibold">
                  <tr>
                    <th className="px-5 py-3.5">Hari</th>
                    <th className="px-5 py-3.5">Guru Piket</th>
                    <th className="px-5 py-3.5">Peran Piket</th>
                    <th className="px-5 py-3.5 text-center">Jam Pelajaran</th>
                    <th className="px-5 py-3.5">Lokasi Piket</th>
                    <th className="px-5 py-3.5">Keterangan</th>
                    <th className="px-5 py-3.5 text-center">Aksi Edit / Hapus</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100 dark:divide-slate-800">
                  {guruPiketList.length === 0 ? (
                    <tr>
                      <td colSpan={7} className="px-6 py-8 text-center text-gray-400">
                        Belum ada jadwal Guru Piket yang diatur.
                      </td>
                    </tr>
                  ) : (
                    guruPiketList.map((item) => (
                      <tr key={item.id} className="hover:bg-gray-50/50 transition-colors">
                        <td className="px-5 py-3.5 font-bold text-blue-600 dark:text-blue-400">
                          <span className="px-2.5 py-1 bg-blue-50 dark:bg-blue-950 text-blue-700 dark:text-blue-300 text-xs rounded-lg">
                            {item.hari}
                          </span>
                        </td>
                        <td className="px-5 py-3.5 font-bold text-gray-900 dark:text-white">
                          <div>{item.guru?.nama}</div>
                          <div className="text-xs font-normal text-gray-400">NIP: {item.guru?.nip}</div>
                        </td>
                        <td className="px-5 py-3.5">
                          <span className={`px-2.5 py-1 text-xs font-bold rounded-full ${
                            item.peranPiket?.includes("Waka") ? "bg-cyan-100 text-cyan-700" :
                            item.peranPiket?.includes("Tatib") ? "bg-rose-100 text-rose-700" :
                            "bg-blue-100 text-blue-700"
                          }`}>
                            {item.peranPiket || "Piket Guru"}
                          </span>
                        </td>
                        <td className="px-5 py-3.5 text-center">
                          <span className="px-3 py-1 bg-amber-50 text-amber-700 border border-amber-200 text-xs font-bold rounded-xl">
                            Jam Ke {item.jamMulai || 1} - {item.jamSelesai || 10}
                          </span>
                        </td>
                        <td className="px-5 py-3.5 text-xs font-semibold">{item.lokasiPiket || "-"}</td>
                        <td className="px-5 py-3.5 text-xs text-gray-400">{item.keterangan || "-"}</td>
                        <td className="px-5 py-3.5 text-center">
                          {canManageGuruPiket ? (
                            <div className="flex items-center justify-center gap-1">
                              <button
                                onClick={() => handleOpenEditPiket(item)}
                                className="p-1.5 text-gray-500 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                                title="Edit Guru Piket"
                                aria-label="Edit Guru Piket"
                              >
                                <Pencil size={15} />
                              </button>
                              <button
                                onClick={() => handleDeletePiket(item.id)}
                                className="p-1.5 text-gray-500 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors"
                                title="Hapus Guru Piket"
                                aria-label="Hapus Guru Piket"
                              >
                                <Trash2 size={15} />
                              </button>
                            </div>
                          ) : (
                            <span className="text-xs text-gray-400 font-medium italic">Read-Only</span>
                          )}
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

      {/* Modal Add KBM */}
      {isAdding && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 rounded-2xl p-6 max-w-md w-full shadow-2xl space-y-4">
            <h3 className="text-lg font-bold text-gray-900 dark:text-white">Tambah Jadwal KBM Baru</h3>
            <form onSubmit={handleCreate} className="space-y-3">
              <div>
                <label className="block text-xs font-semibold mb-1">Hari</label>
                <select
                  value={form.hari}
                  onChange={(e) => setForm({ ...form, hari: e.target.value })}
                  className="w-full px-3.5 py-2 bg-gray-50 border rounded-xl text-sm"
                >
                  {HARI_LIST.map((h) => (
                    <option key={h} value={h}>{h}</option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold mb-1">Jam Mulai</label>
                  <input
                    type="time"
                    value={form.jamMulai}
                    onChange={(e) => setForm({ ...form, jamMulai: e.target.value })}
                    className="w-full px-3.5 py-2 bg-gray-50 border rounded-xl text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">Jam Selesai</label>
                  <input
                    type="time"
                    value={form.jamSelesai}
                    onChange={(e) => setForm({ ...form, jamSelesai: e.target.value })}
                    className="w-full px-3.5 py-2 bg-gray-50 border rounded-xl text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold mb-1">Kelas</label>
                <select
                  value={form.kelasId}
                  onChange={(e) => setForm({ ...form, kelasId: e.target.value })}
                  className="w-full px-3.5 py-2 bg-gray-50 border rounded-xl text-sm"
                >
                  {kelases.map((k) => (
                    <option key={k.id} value={k.id}>{k.nama}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold mb-1">Guru Pengampu</label>
                <select
                  value={form.guruId}
                  onChange={(e) => setForm({ ...form, guruId: e.target.value })}
                  className="w-full px-3.5 py-2 bg-gray-50 border rounded-xl text-sm"
                >
                  {gurus.map((g) => (
                    <option key={g.id} value={g.id}>{g.nama}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold mb-1">Mata Pelajaran</label>
                <select
                  value={form.mapelId}
                  onChange={(e) => setForm({ ...form, mapelId: e.target.value })}
                  className="w-full px-3.5 py-2 bg-gray-50 border rounded-xl text-sm"
                >
                  {mapels.map((m) => (
                    <option key={m.id} value={m.id}>{m.nama}</option>
                  ))}
                </select>
              </div>

              <div className="pt-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsAdding(false)}
                  className="px-4 py-2 bg-gray-100 rounded-xl text-sm font-medium"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={loading}
                  className="px-4 py-2 bg-blue-600 text-white rounded-xl text-sm font-medium hover:bg-blue-700"
                >
                  {loading ? "Menyimpan..." : "Simpan Jadwal"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal Edit KBM */}
      {editItem && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 rounded-2xl p-6 max-w-md w-full shadow-2xl space-y-4">
            <h3 className="text-lg font-bold text-gray-900 dark:text-white">Edit Jadwal KBM</h3>
            <form onSubmit={handleUpdate} className="space-y-3">
              <div>
                <label className="block text-xs font-semibold mb-1">Hari</label>
                <select
                  value={editForm.hari}
                  onChange={(e) => setEditForm({ ...editForm, hari: e.target.value })}
                  className="w-full px-3.5 py-2 bg-gray-50 border rounded-xl text-sm"
                >
                  {HARI_LIST.map((h) => (
                    <option key={h} value={h}>{h}</option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold mb-1">Jam Mulai</label>
                  <input
                    type="time"
                    value={editForm.jamMulai}
                    onChange={(e) => setEditForm({ ...editForm, jamMulai: e.target.value })}
                    className="w-full px-3.5 py-2 bg-gray-50 border rounded-xl text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">Jam Selesai</label>
                  <input
                    type="time"
                    value={editForm.jamSelesai}
                    onChange={(e) => setEditForm({ ...editForm, jamSelesai: e.target.value })}
                    className="w-full px-3.5 py-2 bg-gray-50 border rounded-xl text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold mb-1">Kelas</label>
                <select
                  value={editForm.kelasId}
                  onChange={(e) => setEditForm({ ...editForm, kelasId: e.target.value })}
                  className="w-full px-3.5 py-2 bg-gray-50 border rounded-xl text-sm"
                >
                  {kelases.map((k) => (
                    <option key={k.id} value={k.id}>{k.nama}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold mb-1">Guru Pengampu</label>
                <select
                  value={editForm.guruId}
                  onChange={(e) => setEditForm({ ...editForm, guruId: e.target.value })}
                  className="w-full px-3.5 py-2 bg-gray-50 border rounded-xl text-sm"
                >
                  {gurus.map((g) => (
                    <option key={g.id} value={g.id}>{g.nama}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold mb-1">Mata Pelajaran</label>
                <select
                  value={editForm.mapelId}
                  onChange={(e) => setEditForm({ ...editForm, mapelId: e.target.value })}
                  className="w-full px-3.5 py-2 bg-gray-50 border rounded-xl text-sm"
                >
                  {mapels.map((m) => (
                    <option key={m.id} value={m.id}>{m.nama}</option>
                  ))}
                </select>
              </div>

              <div className="pt-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setEditItem(null)}
                  className="px-4 py-2 bg-gray-100 rounded-xl text-sm font-medium"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={loading}
                  className="px-4 py-2 bg-blue-600 text-white rounded-xl text-sm font-medium hover:bg-blue-700"
                >
                  {loading ? "Menyimpan..." : "Update Jadwal"}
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

      {/* Modal Form Tambah / Edit Surat Dispensasi Guru Piket */}
      {isModalDispensasiOpen && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 rounded-2xl p-6 max-w-xl w-full shadow-2xl space-y-4 max-h-[90vh] overflow-y-auto">
            <h3 className="text-lg font-bold text-gray-900 dark:text-white flex items-center gap-2">
              <Award className="text-blue-600" size={22} />
              Terbitkan Surat Dispensasi Siswa (Guru Piket)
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
                    value={dispensasiGuruPiketId}
                    onChange={(e) => setDispensasiGuruPiketId(e.target.value)}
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
                  onClick={() => setIsModalDispensasiOpen(false)}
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
                  Simpan & Terbitkan Surat
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

"use client";

import { useState } from "react";
import { updatePengaturanSekolah, createMapel, createJurusan, createKelas, createTahunAjaran, setActiveTahunAjaran, deleteMapel, deleteJurusan, deleteKelas, deleteTahunAjaran, createJamPelajaran, deleteJamPelajaran, applyPresetJamPelajaran } from "@/app/actions/pengaturan";
import { updateHakAksesRole, resetHakAksesMatrix } from "@/app/actions/hakAkses";
import { DEFAULT_ROLE_PERMISSIONS } from "@/lib/permissions";
import { MasterExcelActions } from "@/components/MasterExcelActions";
import { EditMasterModal } from "@/components/EditMasterModal";
import { Save, Building, Mail, Phone, Globe, MapPin, Loader2, CheckCircle2, UserCheck, School, BookOpen, Calendar, Plus, Trash2, Pencil, Clock, ShieldCheck, RotateCcw } from "lucide-react";
import { toast } from "sonner";

interface PengaturanClientProps {
  pengaturan: any;
  kelases: any[];
  jurusans: any[];
  mapels: any[];
  tahunAjarans: any[];
  jamPelajarans?: any[];
  initialMatrix?: any;
}

export function PengaturanClient({ pengaturan, kelases, jurusans, mapels, tahunAjarans, jamPelajarans = [], initialMatrix }: PengaturanClientProps) {
  const [activeTab, setActiveTab] = useState<"identitas" | "kelas" | "mapel" | "ta" | "jam" | "hakAkses">("identitas");
  const [matrix, setMatrix] = useState<Record<string, any>>(initialMatrix || DEFAULT_ROLE_PERMISSIONS);
  const [selectedRole, setSelectedRole] = useState<string>("WAKA_KURIKULUM");

  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  const [form, setForm] = useState({
    nama: pengaturan?.nama || "",
    alamat: pengaturan?.alamat || "",
    email: pengaturan?.email || "",
    noTelp: pengaturan?.noTelp || "",
    website: pengaturan?.website || "",
    logoUrl: pengaturan?.logoUrl || "",
    kepalaSekolah: pengaturan?.kepalaSekolah || "",
    nipKepalaSekolah: pengaturan?.nipKepalaSekolah || "",
  });

  const [editModal, setEditModal] = useState<{ type: "jurusan" | "kelas" | "mapel" | "ta" | "jam" | null; item: any | null }>({
    type: null,
    item: null,
  });
  const [newMapelNama, setNewMapelNama] = useState("");
  const [newMapelKode, setNewMapelKode] = useState("");
  const [newJurusanNama, setNewJurusanNama] = useState("");
  const [newJurusanKode, setNewJurusanKode] = useState("");
  const [newKelasNama, setNewKelasNama] = useState("");
  const [newKelasTingkat, setNewKelasTingkat] = useState(10);
  const [newKelasJurusanId, setNewKelasJurusanId] = useState(jurusans[0]?.id || "");
  const [selectedHariFilter, setSelectedHariFilter] = useState("Semua Hari");
  const [newJamHari, setNewJamHari] = useState("Semua Hari");
  const maxJamKe = jamPelajarans.length > 0 ? Math.max(...jamPelajarans.map((j) => j.jamKe)) : 0;
  const [newJamKe, setNewJamKe] = useState(maxJamKe + 1);
  const [newJamMulai, setNewJamMulai] = useState("07:00");
  const [newJamSelesai, setNewJamSelesai] = useState("07:45");
  const [newJamKeterangan, setNewJamKeterangan] = useState("KBM");

  const handleSubmitIdentitas = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setMessage(null);

    const formData = new FormData();
    Object.entries(form).forEach(([key, val]) => formData.append(key, val));

    const res = await updatePengaturanSekolah(formData);
    setLoading(false);

    if (res.error) {
      toast.error(res.error);
    } else {
      setMessage("Identitas Sekolah & Kepala Sekolah berhasil disimpan!");
      setTimeout(() => setMessage(null), 3000);
    }
  };

  const handleAddMapel = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMapelNama || !newMapelKode) return;
    setLoading(true);
    const res = await createMapel(newMapelNama, newMapelKode);
    setLoading(false);
    if (res.error) toast.error(res.error);
    else {
      setNewMapelNama("");
      setNewMapelKode("");
      toast.success("Mapel berhasil ditambahkan!");
    }
  };

  const handleAddJurusan = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newJurusanNama || !newJurusanKode) return;
    setLoading(true);
    const res = await createJurusan(newJurusanNama, newJurusanKode);
    setLoading(false);
    if (res.error) toast.error(res.error);
    else {
      setNewJurusanNama("");
      setNewJurusanKode("");
      toast.success("Jurusan berhasil ditambahkan!");
    }
  };

  const handleAddKelas = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newKelasNama || !newKelasJurusanId) return;
    setLoading(true);
    const res = await createKelas(newKelasNama, newKelasTingkat, newKelasJurusanId);
    setLoading(false);
    if (res.error) toast.error(res.error);
    else {
      setNewKelasNama("");
      toast.success("Kelas berhasil ditambahkan!");
    }
  };

  const handleAddJamPelajaran = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    const res = await createJamPelajaran(newJamHari, newJamKe, newJamMulai, newJamSelesai, newJamKeterangan);
    setLoading(false);
    if (res.error) toast.error(res.error);
    else {
      setNewJamKe((prev) => prev + 1);
      toast.success("Jam Pelajaran berhasil ditambahkan!");
    }
  };

  const handleTogglePermission = (role: string, module: string, action: string) => {
    setMatrix((prev) => {
      const currentRolePerms = prev[role] || DEFAULT_ROLE_PERMISSIONS[role] || DEFAULT_ROLE_PERMISSIONS["GURU_MAPEL"];
      const currentModPerms = currentRolePerms[module] || {};
      
      return {
        ...prev,
        [role]: {
          ...currentRolePerms,
          [module]: {
            ...currentModPerms,
            [action]: !currentModPerms[action],
          },
        },
      };
    });
  };

  const handleSaveHakAksesRole = async (role: string) => {
    setLoading(true);
    const perms = matrix[role] || DEFAULT_ROLE_PERMISSIONS[role];
    const res = await updateHakAksesRole(role, perms);
    setLoading(false);
    if (res.error) toast.error(res.error);
    else {
      setMessage(`Aturan Hak Akses Role ${role} berhasil disimpan & diterapkan!`);
      setTimeout(() => setMessage(null), 3500);
    }
  };

  const handleResetHakAkses = async () => {
    if (confirm("Kembalikan Matriks Hak Akses ke Preset Default Sekolah?")) {
      setLoading(true);
      const res = await resetHakAksesMatrix();
      setLoading(false);
      if (res.error) toast.error(res.error);
      else {
        setMatrix(DEFAULT_ROLE_PERMISSIONS);
        setMessage("Matriks Hak Akses berhasil dikembalikan ke Preset Default!");
        setTimeout(() => setMessage(null), 3500);
      }
    }
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-500 w-full min-w-0 max-w-4xl overflow-hidden pb-12">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Pengaturan & Master Data</h1>
          <p className="text-gray-500 text-sm mt-1">Kelola Identitas Sekolah, Kepala Sekolah, Kelas, Mapel, Jam Pelajaran, dan Tahun Ajaran.</p>
        </div>
      </div>

      {message && (
        <div className="p-4 bg-emerald-50 border border-emerald-200 text-emerald-700 rounded-xl flex items-center gap-3 animate-in slide-in-from-top">
          <CheckCircle2 size={20} />
          <span className="text-sm font-medium">{message}</span>
        </div>
      )}

      {/* Navigasi Tab Pengaturan (M3 Pill Chips) */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1 select-none scrollbar-none">
        <button
          onClick={() => setActiveTab("identitas")}
          className={`flex items-center gap-2 px-4 py-2 rounded-full text-xs sm:text-sm font-bold transition-all whitespace-nowrap active:scale-95 ${
            activeTab === "identitas"
              ? "bg-blue-600 text-white shadow-md shadow-blue-500/25"
              : "bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700"
          }`}
        >
          <Building size={15} />
          Identitas & Kop Surat
        </button>
        <button
          onClick={() => setActiveTab("kelas")}
          className={`flex items-center gap-2 px-4 py-2 rounded-full text-xs sm:text-sm font-bold transition-all whitespace-nowrap active:scale-95 ${
            activeTab === "kelas"
              ? "bg-blue-600 text-white shadow-md shadow-blue-500/25"
              : "bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700"
          }`}
        >
          <School size={15} />
          Master Kelas & Jurusan
        </button>
        <button
          onClick={() => setActiveTab("mapel")}
          className={`flex items-center gap-2 px-4 py-2 rounded-full text-xs sm:text-sm font-bold transition-all whitespace-nowrap active:scale-95 ${
            activeTab === "mapel"
              ? "bg-blue-600 text-white shadow-md shadow-blue-500/25"
              : "bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700"
          }`}
        >
          <BookOpen size={15} />
          Master Mapel
        </button>
        <button
          onClick={() => setActiveTab("jam")}
          className={`flex items-center gap-2 px-4 py-2 rounded-full text-xs sm:text-sm font-bold transition-all whitespace-nowrap active:scale-95 ${
            activeTab === "jam"
              ? "bg-blue-600 text-white shadow-md shadow-blue-500/25"
              : "bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700"
          }`}
        >
          <Clock size={15} />
          Jam Pelajaran
        </button>
        <button
          onClick={() => setActiveTab("ta")}
          className={`flex items-center gap-2 px-4 py-2 rounded-full text-xs sm:text-sm font-bold transition-all whitespace-nowrap active:scale-95 ${
            activeTab === "ta"
              ? "bg-blue-600 text-white shadow-md shadow-blue-500/25"
              : "bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700"
          }`}
        >
          <Calendar size={15} />
          Tahun Ajaran
        </button>
        <button
          onClick={() => setActiveTab("hakAkses")}
          className={`flex items-center gap-2 px-4 py-2 rounded-full text-xs sm:text-sm font-bold transition-all whitespace-nowrap active:scale-95 ${
            activeTab === "hakAkses"
              ? "bg-blue-600 text-white shadow-md shadow-blue-500/25"
              : "bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700"
          }`}
        >
          <ShieldCheck size={15} />
          Hak Akses Modul
        </button>
      </div>

      {/* Tab 1: Identitas & Kop Surat */}
      {activeTab === "identitas" && (
        <form onSubmit={handleSubmitIdentitas} className="bg-white rounded-2xl shadow-sm border border-gray-100 p-4 sm:p-8 space-y-6">
          <div className="flex flex-col sm:flex-row items-center sm:items-start gap-4 sm:gap-6 pb-6 border-b border-gray-100">
            <div className="w-20 h-20 shrink-0 rounded-2xl bg-blue-50 border-2 border-blue-100 flex items-center justify-center overflow-hidden relative">
              {form.logoUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img 
                  src={form.logoUrl} 
                  alt="Logo" 
                  className="w-full h-full object-cover" 
                  onError={(e) => {
                    (e.target as HTMLImageElement).src = "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='100' height='100' viewBox='0 0 24 24' fill='none' stroke='%23ef4444' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'><circle cx='12' cy='12' r='10'></circle><line x1='15' y1='9' x2='9' y2='15'></line><line x1='9' y1='9' x2='15' y2='15'></line></svg>";
                    (e.target as HTMLImageElement).className = "w-1/2 h-1/2 m-auto opacity-50";
                  }}
                />
              ) : (
                <Building size={32} className="text-blue-400" />
              )}
            </div>
            <div className="flex-1 w-full space-y-1">
              <h3 className="text-base font-semibold text-gray-900 text-center sm:text-left">URL Logo Sekolah</h3>
              <p className="text-xs text-gray-500 text-center sm:text-left">Masukkan link/URL gambar logo transparan untuk Kop Surat.</p>
              <input
                type="text"
                placeholder="https://domain.com/logo.png atau Link Google Drive"
                value={form.logoUrl}
                onChange={(e) => {
                  let url = e.target.value;
                  // Auto-convert Google Drive share link to direct image link
                  const gDriveFileMatch = url.match(/drive\.google\.com\/file\/d\/([a-zA-Z0-9_-]+)/);
                  const gDriveIdMatch = url.match(/id=([a-zA-Z0-9_-]+)/);
                  
                  if (gDriveFileMatch && gDriveFileMatch[1]) {
                    url = `https://drive.google.com/uc?export=view&id=${gDriveFileMatch[1]}`;
                  } else if (gDriveIdMatch && gDriveIdMatch[1] && url.includes('drive.google.com')) {
                    url = `https://drive.google.com/uc?export=view&id=${gDriveIdMatch[1]}`;
                  }
                  
                  setForm({ ...form, logoUrl: url });
                }}
                className="w-full text-xs px-3 py-2 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20"
              />
            </div>
          </div>

          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Nama Resmi Sekolah</label>
              <div className="relative">
                <Building className="absolute left-3.5 top-3 text-gray-400" size={18} />
                <input
                  type="text"
                  required
                  value={form.nama}
                  onChange={(e) => setForm({ ...form, nama: e.target.value })}
                  className="w-full pl-11 pr-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Alamat Lengkap</label>
              <div className="relative">
                <MapPin className="absolute left-3.5 top-3 text-gray-400" size={18} />
                <textarea
                  rows={2}
                  required
                  value={form.alamat}
                  onChange={(e) => setForm({ ...form, alamat: e.target.value })}
                  className="w-full pl-11 pr-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm resize-none"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Email Resmi</label>
                <div className="relative">
                  <Mail className="absolute left-3.5 top-3 text-gray-400" size={18} />
                  <input
                    type="email"
                    required
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                    className="w-full pl-11 pr-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">No. Telepon / Fax</label>
                <div className="relative">
                  <Phone className="absolute left-3.5 top-3 text-gray-400" size={18} />
                  <input
                    type="text"
                    required
                    value={form.noTelp}
                    onChange={(e) => setForm({ ...form, noTelp: e.target.value })}
                    className="w-full pl-11 pr-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm"
                  />
                </div>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Website Resmi</label>
              <div className="relative">
                <Globe className="absolute left-3.5 top-3 text-gray-400" size={18} />
                <input
                  type="url"
                  value={form.website}
                  onChange={(e) => setForm({ ...form, website: e.target.value })}
                  className="w-full pl-11 pr-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm"
                  placeholder="https://www.sman1indonesia.sch.id"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-3 border-t border-gray-100">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Nama Kepala Sekolah (Untuk TTD Laporan)</label>
                <div className="relative">
                  <UserCheck className="absolute left-3.5 top-3 text-gray-400" size={18} />
                  <input
                    type="text"
                    value={form.kepalaSekolah}
                    onChange={(e) => setForm({ ...form, kepalaSekolah: e.target.value })}
                    className="w-full pl-11 pr-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm"
                    placeholder="Dr. H. Ahmad Dahlan, M.Pd."
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">NIP Kepala Sekolah</label>
                <input
                  type="text"
                  value={form.nipKepalaSekolah}
                  onChange={(e) => setForm({ ...form, nipKepalaSekolah: e.target.value })}
                  className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm"
                  placeholder="197001011995031001"
                />
              </div>
            </div>
          </div>

          <div className="pt-4 border-t border-gray-100 flex justify-end">
            <button
              type="submit"
              disabled={loading}
              className="flex items-center gap-2 px-6 py-2.5 bg-blue-600 text-white rounded-xl hover:bg-blue-700 transition-colors shadow-sm shadow-blue-200 text-sm font-medium disabled:opacity-50"
            >
              {loading ? <Loader2 size={18} className="animate-spin" /> : <Save size={18} />}
              Simpan Pengaturan
            </button>
          </div>
        </form>
      )}

      {/* Tab 2: Master Kelas & Jurusan */}
      {activeTab === "kelas" && (
        <div className="space-y-6">
          {/* Form Tambah Jurusan */}
          <form onSubmit={handleAddJurusan} className="bg-white p-4 sm:p-6 rounded-2xl border border-gray-100 shadow-sm space-y-4">
            <div className="flex items-center justify-between flex-wrap gap-2">
              <h3 className="font-bold text-gray-900 text-base">Tambah Jurusan Baru</h3>
              <MasterExcelActions type="jurusan" />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <input
                type="text"
                required
                placeholder="Nama Jurusan (misal: Ilmu Pengetahuan Alam)"
                value={newJurusanNama}
                onChange={(e) => setNewJurusanNama(e.target.value)}
                className="px-3.5 py-2 bg-gray-50 border border-gray-200 rounded-xl text-sm"
              />
              <input
                type="text"
                required
                placeholder="Kode Jurusan (misal: IPA)"
                value={newJurusanKode}
                onChange={(e) => setNewJurusanKode(e.target.value)}
                className="px-3.5 py-2 bg-gray-50 border border-gray-200 rounded-xl text-sm"
              />
            </div>
            <button type="submit" disabled={loading} className="px-4 py-2 bg-blue-600 text-white text-xs font-medium rounded-xl flex items-center gap-1.5">
              <Plus size={14} /> Tambah Jurusan
            </button>
          </form>

          {/* Daftar Jurusan (Tepat di bawah Form Tambah Jurusan) */}
          <div className="bg-white p-4 sm:p-6 rounded-2xl border border-gray-100 shadow-sm space-y-3">
            <h3 className="font-bold text-gray-900 text-base">Daftar Jurusan Terdaftar ({jurusans.length})</h3>
            <div className="flex flex-wrap gap-2">
              {jurusans.length === 0 ? (
                <span className="text-xs text-gray-400 italic">Belum ada jurusan terdaftar.</span>
              ) : (
                jurusans.map((j) => (
                  <span key={j.id} className="px-3 py-1.5 bg-cyan-50 text-cyan-700 rounded-xl text-xs font-semibold flex items-center gap-1.5">
                    {j.nama} ({j.kode})
                    <button
                      onClick={() => setEditModal({ type: "jurusan", item: j })}
                      className="hover:text-blue-600 transition-colors p-0.5"
                      title="Edit Jurusan"
                    >
                      <Pencil size={13} />
                    </button>
                    <button
                      onClick={async () => {
                        if (confirm(`Hapus jurusan ${j.nama}?`)) {
                          setLoading(true);
                          const res = await deleteJurusan(j.id);
                          setLoading(false);
                          if (res?.error) toast.error(res.error);
                        }
                      }}
                      className="hover:text-red-600 transition-colors p-0.5"
                      title="Hapus Jurusan"
                    >
                      <Trash2 size={13} />
                    </button>
                  </span>
                ))
              )}
            </div>
          </div>

          {/* Form Tambah Kelas */}
          <form onSubmit={handleAddKelas} className="bg-white p-4 sm:p-6 rounded-2xl border border-gray-100 shadow-sm space-y-4">
            <div className="flex items-center justify-between flex-wrap gap-2">
              <h3 className="font-bold text-gray-900 text-base">Tambah Kelas Baru</h3>
              <MasterExcelActions type="kelas" />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <input
                type="text"
                required
                placeholder="Nama Kelas (misal: X IPA 1)"
                value={newKelasNama}
                onChange={(e) => setNewKelasNama(e.target.value)}
                className="px-3.5 py-2 bg-gray-50 border border-gray-200 rounded-xl text-sm"
              />
              <select
                value={newKelasTingkat}
                onChange={(e) => setNewKelasTingkat(parseInt(e.target.value))}
                className="px-3.5 py-2 bg-gray-50 border border-gray-200 rounded-xl text-sm"
              >
                <option value={10}>Tingkat 10 (X)</option>
                <option value={11}>Tingkat 11 (XI)</option>
                <option value={12}>Tingkat 12 (XII)</option>
              </select>
              <select
                value={newKelasJurusanId}
                onChange={(e) => setNewKelasJurusanId(e.target.value)}
                className="px-3.5 py-2 bg-gray-50 border border-gray-200 rounded-xl text-sm"
              >
                {jurusans.map((j) => (
                  <option key={j.id} value={j.id}>
                    Jurusan: {j.nama} ({j.kode})
                  </option>
                ))}
              </select>
            </div>
            <button type="submit" disabled={loading} className="px-4 py-2 bg-blue-600 text-white text-xs font-medium rounded-xl flex items-center gap-1.5">
              <Plus size={14} /> Tambah Kelas
            </button>
          </form>

          {/* Daftar Kelas */}
          <div className="bg-white p-4 sm:p-6 rounded-2xl border border-gray-100 shadow-sm space-y-3">
            <h3 className="font-bold text-gray-900 text-base">Daftar Kelas Terdaftar ({kelases.length})</h3>
            <div className="flex flex-wrap gap-2">
              {kelases.length === 0 ? (
                <span className="text-xs text-gray-400 italic">Belum ada kelas terdaftar.</span>
              ) : (
                kelases.map((k) => (
                  <span key={k.id} className="px-3 py-1.5 bg-blue-50 text-blue-700 rounded-xl text-xs font-semibold flex items-center gap-1.5">
                    {k.nama} ({k.jurusan?.kode})
                    <button
                      onClick={() => setEditModal({ type: "kelas", item: k })}
                      className="hover:text-blue-600 transition-colors p-0.5"
                      title="Edit Kelas"
                    >
                      <Pencil size={13} />
                    </button>
                    <button
                      onClick={async () => {
                        if (confirm(`Hapus kelas ${k.nama}?`)) {
                          setLoading(true);
                          const res = await deleteKelas(k.id);
                          setLoading(false);
                          if (res?.error) toast.error(res.error);
                        }
                      }}
                      className="hover:text-red-600 transition-colors p-0.5"
                      title="Hapus Kelas"
                    >
                      <Trash2 size={13} />
                    </button>
                  </span>
                ))
              )}
            </div>
          </div>
        </div>
      )}

      {/* Tab 3: Master Mapel */}
      {activeTab === "mapel" && (
        <div className="space-y-6">
          <form onSubmit={handleAddMapel} className="bg-white p-4 sm:p-6 rounded-2xl border border-gray-100 shadow-sm space-y-4">
            <div className="flex items-center justify-between flex-wrap gap-2">
              <h3 className="font-bold text-gray-900 text-base">Tambah Mata Pelajaran Baru</h3>
              <MasterExcelActions type="mapel" />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <input
                type="text"
                required
                placeholder="Nama Mapel (misal: Matematika Wajib)"
                value={newMapelNama}
                onChange={(e) => setNewMapelNama(e.target.value)}
                className="px-3.5 py-2 bg-gray-50 border border-gray-200 rounded-xl text-sm"
              />
              <input
                type="text"
                required
                placeholder="Kode Mapel (misal: MTK)"
                value={newMapelKode}
                onChange={(e) => setNewMapelKode(e.target.value)}
                className="px-3.5 py-2 bg-gray-50 border border-gray-200 rounded-xl text-sm"
              />
            </div>
            <button type="submit" disabled={loading} className="px-4 py-2 bg-blue-600 text-white text-xs font-medium rounded-xl flex items-center gap-1.5">
              <Plus size={14} /> Tambah Mapel
            </button>
          </form>

          <div className="bg-white p-4 sm:p-6 rounded-2xl border border-gray-100 shadow-sm space-y-3">
            <h3 className="font-bold text-gray-900 text-base">Daftar Mata Pelajaran ({mapels.length})</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {mapels.map((m) => (
                <div key={m.id} className="p-3 bg-gray-50 rounded-xl border border-gray-100 flex items-center justify-between text-xs">
                  <div className="flex items-center gap-2">
                    <span className="font-semibold text-gray-900">{m.nama}</span>
                    <span className="px-2 py-0.5 bg-blue-100 text-blue-700 font-bold rounded">{m.kode}</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <button
                      onClick={() => setEditModal({ type: "mapel", item: m })}
                      className="text-gray-400 hover:text-blue-600 transition-colors p-1"
                      title="Edit Mapel"
                    >
                      <Pencil size={14} />
                    </button>
                    <button
                      onClick={async () => {
                        if (confirm(`Hapus mapel ${m.nama}?`)) {
                          setLoading(true);
                          const res = await deleteMapel(m.id);
                          setLoading(false);
                          if (res?.error) toast.error(res.error);
                        }
                      }}
                      className="text-gray-400 hover:text-red-600 transition-colors p-1"
                      title="Hapus Mapel"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Tab 4: Tahun Ajaran */}
      {activeTab === "ta" && (
        <div className="space-y-6">
          {/* Form Tambah Tahun Ajaran */}
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              setLoading(true);
              const formEl = e.currentTarget;
              const formData = new FormData(formEl);
              const nama = formData.get("nama") as string;
              const semester = parseInt(formData.get("semester") as string);
              const isActive = formData.get("isActive") === "true";

              const res = await createTahunAjaran(nama, semester, isActive);
              setLoading(false);

              if (res.error) toast.error(res.error);
              else {
                toast.success("Tahun Ajaran berhasil ditambahkan!");
                formEl.reset();
              }
            }}
            className="bg-white p-4 sm:p-6 rounded-2xl border border-gray-100 shadow-sm space-y-4"
          >
            <h3 className="font-bold text-gray-900 text-base">Tambah Tahun Ajaran Baru</h3>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <input
                type="text"
                name="nama"
                required
                placeholder="Misal: 2026/2027"
                className="px-3.5 py-2 bg-gray-50 border border-gray-200 rounded-xl text-sm"
              />
              <select name="semester" className="px-3.5 py-2 bg-gray-50 border border-gray-200 rounded-xl text-sm">
                <option value={1}>Semester 1 (Ganjil)</option>
                <option value={2}>Semester 2 (Genap)</option>
              </select>
              <select name="isActive" className="px-3.5 py-2 bg-gray-50 border border-gray-200 rounded-xl text-sm">
                <option value="true">Langsung Aktifkan</option>
                <option value="false">Non-Aktif</option>
              </select>
            </div>
            <button type="submit" disabled={loading} className="px-4 py-2 bg-blue-600 text-white text-xs font-medium rounded-xl flex items-center gap-1.5">
              <Plus size={14} /> Simpan Tahun Ajaran
            </button>
          </form>

          {/* Daftar Tahun Ajaran */}
          <div className="bg-white p-4 sm:p-6 rounded-2xl border border-gray-100 shadow-sm space-y-4">
            <h3 className="font-bold text-gray-900 text-base">Daftar Tahun Ajaran</h3>
            <div className="space-y-3">
              {tahunAjarans.map((ta) => (
                <div key={ta.id} className="p-4 bg-gray-50 rounded-xl border border-gray-100 flex items-center justify-between">
                  <div>
                    <h4 className="font-bold text-gray-900 text-sm">Tahun Ajaran {ta.nama}</h4>
                    <p className="text-xs text-gray-500">Semester {ta.semester === 1 ? "1 (Ganjil)" : "2 (Genap)"}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    {ta.isActive ? (
                      <span className="px-3 py-1 bg-emerald-100 text-emerald-700 text-xs font-bold rounded-full">
                        Aktif saat ini
                      </span>
                    ) : (
                      <button
                        onClick={async () => {
                          setLoading(true);
                          await setActiveTahunAjaran(ta.id);
                          setLoading(false);
                        }}
                        className="px-3 py-1 bg-gray-200 hover:bg-blue-600 hover:text-white text-gray-700 text-xs font-medium rounded-xl transition-colors"
                      >
                        Aktifkan
                      </button>
                    )}

                    <button
                      onClick={() => setEditModal({ type: "ta", item: ta })}
                      className="p-2 text-gray-400 hover:text-blue-600 hover:bg-gray-200/60 rounded-lg transition-colors"
                      title="Edit Tahun Ajaran"
                    >
                      <Pencil size={15} />
                    </button>

                    <button
                      onClick={async () => {
                        if (confirm(`Hapus Tahun Ajaran ${ta.nama}?`)) {
                          setLoading(true);
                          const res = await deleteTahunAjaran(ta.id);
                          setLoading(false);
                          if (res?.error) toast.error(res.error);
                        }
                      }}
                      className="p-2 text-gray-400 hover:text-red-600 hover:bg-gray-200/60 rounded-lg transition-colors"
                      title="Hapus Tahun Ajaran"
                    >
                      <Trash2 size={15} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Tab 5: Master Jam Pelajaran */}
      {activeTab === "jam" && (
        <div className="space-y-6">
          {/* Form Tambah Jam Pelajaran */}
          <div className="bg-white p-4 sm:p-6 rounded-2xl border border-gray-100 shadow-sm space-y-4">
            <h3 className="font-bold text-gray-900 text-base flex items-center gap-2">
              <Clock size={18} className="text-blue-600" />
              Tambah Jam Pelajaran
            </h3>

            <form onSubmit={handleAddJamPelajaran} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">Berlaku Untuk Hari</label>
                  <select
                    value={newJamHari}
                    onChange={(e) => setNewJamHari(e.target.value)}
                    className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm font-medium text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                  >
                    <option value="Semua Hari">Semua Hari (Default)</option>
                    <option value="Senin">Senin</option>
                    <option value="Selasa">Selasa</option>
                    <option value="Rabu">Rabu</option>
                    <option value="Kamis">Kamis</option>
                    <option value="Jumat">Jumat</option>
                    <option value="Sabtu">Sabtu</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">Jam Ke-</label>
                  <input
                    type="number"
                    min={1}
                    max={12}
                    required
                    value={newJamKe}
                    onChange={(e) => setNewJamKe(parseInt(e.target.value) || 1)}
                    className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm font-medium text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">Jam Mulai</label>
                  <input
                    type="time"
                    required
                    value={newJamMulai}
                    onChange={(e) => setNewJamMulai(e.target.value)}
                    className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm font-medium text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">Jam Selesai</label>
                  <input
                    type="time"
                    required
                    value={newJamSelesai}
                    onChange={(e) => setNewJamSelesai(e.target.value)}
                    className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm font-medium text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">Keterangan / Aktivitas</label>
                <input
                  type="text"
                  value={newJamKeterangan}
                  onChange={(e) => setNewJamKeterangan(e.target.value)}
                  className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm font-medium text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                  placeholder="Misal: KBM, Upacara, Istirahat, Jum'at Khusyu"
                />
              </div>

              <div className="flex justify-end">
                <button
                  type="submit"
                  disabled={loading}
                  className="px-5 py-2.5 bg-blue-600 text-white rounded-xl hover:bg-blue-700 transition-colors shadow-sm text-sm font-medium flex items-center gap-2 disabled:opacity-50"
                >
                  <Plus size={16} />
                  Tambah Jam Pelajaran
                </button>
              </div>
            </form>
          </div>

          {/* Daftar Jam Pelajaran */}
          <div className="bg-white p-4 sm:p-6 rounded-2xl border border-gray-100 shadow-sm space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h3 className="font-bold text-gray-900 text-base">Atur Master Jam Pelajaran Sekolah</h3>
                <p className="text-gray-500 text-xs mt-0.5">Tentukan slot waktu KBM, upacara, dan istirahat per hari.</p>
              </div>

              {/* Preset Buttons */}
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={async () => {
                    if (confirm("Terapkan Preset Jam Pelajaran Hari Senin (Termasuk Upacara)?")) {
                      setLoading(true);
                      const res = await applyPresetJamPelajaran("senin");
                      setLoading(false);
                      if (res.error) toast.error(res.error);
                      else toast.success(`Berhasil menerapkan preset ${res.count} jam hari Senin!`);
                    }
                  }}
                  className="px-3 py-1.5 bg-amber-50 dark:bg-amber-950/60 border border-amber-200 dark:border-amber-900/50 text-amber-800 dark:text-amber-300 rounded-xl text-xs font-semibold hover:bg-amber-100 transition-colors flex items-center gap-1.5"
                >
                  ⚡ Preset Senin (Upacara)
                </button>
                <button
                  type="button"
                  onClick={async () => {
                    if (confirm("Terapkan Preset Jam Pelajaran Hari Jumat (Pendek)?")) {
                      setLoading(true);
                      const res = await applyPresetJamPelajaran("jumat");
                      setLoading(false);
                      if (res.error) toast.error(res.error);
                      else toast.success(`Berhasil menerapkan preset ${res.count} jam hari Jumat!`);
                    }
                  }}
                  className="px-3 py-1.5 bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-900/50 text-emerald-800 dark:text-emerald-300 rounded-xl text-xs font-semibold hover:bg-emerald-100 transition-colors flex items-center gap-1.5"
                >
                  ⚡ Preset Jumat (Pendek)
                </button>
                <button
                  type="button"
                  onClick={async () => {
                    if (confirm("Terapkan Preset Jam Pelajaran Reguler (1-10)?")) {
                      setLoading(true);
                      const res = await applyPresetJamPelajaran("reguler");
                      setLoading(false);
                      if (res.error) toast.error(res.error);
                      else toast.success(`Berhasil menerapkan preset ${res.count} jam Reguler!`);
                    }
                  }}
                  className="px-3 py-1.5 bg-blue-50 dark:bg-blue-950/60 border border-blue-200 dark:border-blue-900/50 text-blue-800 dark:text-blue-300 rounded-xl text-xs font-semibold hover:bg-blue-100 transition-colors flex items-center gap-1.5"
                >
                  ⚡ Preset Reguler (Semua Hari)
                </button>
              </div>
            </div>

            {/* Filter Hari Pills */}
            <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
                {["Semua Hari", "Senin", "Selasa", "Rabu", "Kamis", "Jumat", "Sabtu"].map((h) => (
                  <button
                    key={h}
                    onClick={() => setSelectedHariFilter(h)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all whitespace-nowrap ${
                      selectedHariFilter === h
                        ? "bg-blue-600 text-white shadow-sm"
                        : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                    }`}
                  >
                    {h}
                  </button>
                ))}
              </div>

            {jamPelajarans.filter((j) => selectedHariFilter === "Semua Hari" || j.hari === selectedHariFilter).length === 0 ? (
              <p className="text-sm text-gray-400 text-center py-8">
                Belum ada data Jam Pelajaran untuk filter <span className="font-semibold">{selectedHariFilter}</span>.
              </p>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {jamPelajarans
                  .filter((j) => selectedHariFilter === "Semua Hari" || j.hari === selectedHariFilter)
                  .map((j) => (
                    <div key={j.id} className="p-4 bg-gray-50 rounded-xl border border-gray-100 flex items-center justify-between">
                      <div>
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="px-2.5 py-0.5 bg-blue-100 text-blue-700 font-bold text-xs rounded-md">
                            Jam Ke-{j.jamKe}
                          </span>
                          <span className="px-2 py-0.5 bg-cyan-100 text-cyan-700 font-semibold text-xs rounded-md">
                            {j.hari || "Semua Hari"}
                          </span>
                          <span className="text-xs font-semibold text-gray-600">
                            {j.keterangan || "KBM"}
                          </span>
                        </div>
                        <p className="text-sm font-bold text-gray-900 mt-1.5">
                          {j.jamMulai} - {j.jamSelesai}
                        </p>
                      </div>

                      <div className="flex items-center gap-1">
                        <button
                          onClick={() => setEditModal({ type: "jam", item: j })}
                          className="p-2 text-gray-400 hover:text-blue-600 hover:bg-gray-200/60 rounded-lg transition-colors"
                          title="Edit Jam Pelajaran"
                        >
                          <Pencil size={15} />
                        </button>

                        <button
                          onClick={async () => {
                            if (confirm(`Hapus Jam Ke-${j.jamKe} (${j.hari || "Semua Hari"})?`)) {
                              setLoading(true);
                              const res = await deleteJamPelajaran(j.id);
                              setLoading(false);
                              if (res?.error) toast.error(res.error);
                            }
                          }}
                          className="p-2 text-gray-400 hover:text-red-600 hover:bg-gray-200/60 rounded-lg transition-colors"
                          title="Hapus Jam Pelajaran"
                        >
                          <Trash2 size={15} />
                        </button>
                      </div>
                    </div>
                  ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Tab 6: Matriks Hak Akses Modul (Admin Dynamic RBAC Config) */}
      {activeTab === "hakAkses" && (
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-4 sm:p-8 space-y-6">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 pb-6 border-b border-gray-100">
            <div>
              <div className="flex items-center gap-2">
                <ShieldCheck size={22} className="text-blue-600" />
                <h2 className="text-lg font-bold text-gray-900">Hak Akses Modul</h2>
              </div>
              <p className="text-xs text-gray-500 mt-1">
                Atur kewenangan setiap Peran (Role) di sekolah untuk mengakses, membuat, mengedit, atau menghapus data pada seluruh modul aplikasi.
              </p>
            </div>

            <div className="flex items-center gap-2 w-full sm:w-auto">
              <button
                type="button"
                onClick={handleResetHakAkses}
                className="flex-1 sm:flex-none justify-center px-3.5 py-2 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-colors"
                title="Reset ke Preset Default Sekolah"
              >
                <RotateCcw size={14} />
                Reset Default
              </button>

              <button
                type="button"
                onClick={() => handleSaveHakAksesRole(selectedRole)}
                disabled={loading}
                className="flex-1 sm:flex-none justify-center px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold shadow-md flex items-center gap-2 transition-all disabled:opacity-50"
              >
                {loading ? <Loader2 size={14} className="animate-spin" /> : <Save size={14} />}
                Simpan Role {selectedRole}
              </button>
            </div>
          </div>

          {/* Role Selector Tabs */}
          <div className="flex items-center gap-2 overflow-x-auto pb-2 border-b border-gray-100">
            {[
              { id: "WAKA_KURIKULUM", label: "Waka Kurikulum" },
              { id: "STAF_KURIKULUM", label: "Staf Kurikulum" },
              { id: "WAKA_KESISWAAN", label: "Waka Kesiswaan" },
              { id: "WAKA_SARPRAS", label: "Waka Sarpras" },
              { id: "GURU_BK", label: "Guru BK" },
              { id: "GURU_PIKET", label: "Guru Piket" },
              { id: "WALI_KELAS", label: "Wali Kelas" },
              { id: "GURU_MAPEL", label: "Guru Mapel" },
              { id: "KEPALA_SEKOLAH", label: "Kepala Sekolah" },
              { id: "ADMIN", label: "Admin System" },
            ].map((r) => (
              <button
                key={r.id}
                type="button"
                onClick={() => setSelectedRole(r.id)}
                className={`px-3.5 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap transition-all ${
                  selectedRole === r.id
                    ? "bg-blue-600 text-white shadow-sm"
                    : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                }`}
              >
                {r.label}
              </button>
            ))}
          </div>

          {/* Dynamic Permissions Table for Selected Role */}
          <div className="space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1">
              <span className="text-sm font-bold text-blue-950">
                Pengaturan Hak Akses untuk Role: <span className="text-blue-600 uppercase font-black">{selectedRole}</span>
              </span>
              <span className="text-xs text-gray-400 font-medium italic">
                *Klik checkbox toggle untuk mengizinkan atau mencabut hak akses
              </span>
            </div>

            {/* Mobile Card List for Hak Akses (md:hidden) */}
            <div className="md:hidden space-y-3">
              {[
                {
                  id: "kbm",
                  nama: "Jadwal Pelajaran",
                  desc: "Melihat & mengelola jadwal pelajaran per kelas/guru",
                  specialKey: "import",
                  specialLabel: "Import Excel",
                },
                {
                  id: "piket",
                  nama: "Jadwal Guru Piket",
                  desc: "Melihat jadwal piket & terbitkan surat dispensasi",
                  specialKey: "dispensasi",
                  specialLabel: "Terbitkan Dispensasi",
                },
                {
                  id: "bk",
                  nama: "Bimbingan Konseling (BK)",
                  desc: "Kelola jurnal konseling, SP, & panggilan ortu",
                  specialKey: "panggilanOrtu",
                  specialLabel: "Surat Ortu",
                },
                {
                  id: "pelanggaran",
                  nama: "Catatan Pelanggaran Siswa",
                  desc: "Lapor pelanggaran, kelola poin & status SP",
                  specialKey: "report",
                  specialLabel: "Lapor Pelanggaran",
                },
                {
                  id: "absensi",
                  nama: "Absensi Siswa Harian",
                  desc: "Input presensi Hadir, Sakit, Izin, Alpa per Jam",
                  writeOnly: true,
                  writeLabel: "Input & Edit Absensi",
                },
                {
                  id: "jurnal",
                  nama: "Jurnal Mengajar Guru",
                  desc: "Mengisi jurnal KBM harian & materi pelajaran",
                  writeOnly: true,
                  writeLabel: "Input & Edit Jurnal",
                },
                {
                  id: "nilai",
                  nama: "Input Nilai Siswa",
                  desc: "Input nilai harian, tugas, PTS, & PAS siswa",
                  writeOnly: true,
                  writeLabel: "Input & Edit Nilai",
                },
                {
                  id: "ekstra",
                  nama: "Ekstrakurikuler",
                  desc: "Melihat, kelola ekstra, dan input nilai ekstra",
                  specialKey: "nilai",
                  specialLabel: "Input Nilai Ekstra",
                },
              ].map((mod) => (
                <div key={mod.id} className="p-3.5 rounded-2xl border border-gray-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-xs space-y-3">
                  <div>
                    <h4 className="font-bold text-sm text-gray-900 dark:text-white">{mod.nama}</h4>
                    <p className="text-xs text-gray-500 mt-0.5">{mod.desc}</p>
                  </div>
                  <div className="space-y-2 pt-2 border-t border-gray-100 dark:border-slate-800">
                    <label className="flex items-center justify-between p-2 rounded-xl bg-gray-50 dark:bg-slate-800/60 cursor-pointer">
                      <span className="text-xs font-medium text-gray-700 dark:text-slate-300">Lihat Data (Read)</span>
                      <input
                        type="checkbox"
                        checked={matrix[selectedRole]?.[mod.id]?.read ?? true}
                        onChange={() => handleTogglePermission(selectedRole, mod.id, "read")}
                        className="w-4 h-4 text-blue-600 rounded border-gray-300 focus:ring-blue-500 cursor-pointer"
                      />
                    </label>

                    {!mod.writeOnly ? (
                      <label className="flex items-center justify-between p-2 rounded-xl bg-gray-50 dark:bg-slate-800/60 cursor-pointer">
                        <span className="text-xs font-medium text-gray-700 dark:text-slate-300">Kelola / Edit / Hapus</span>
                        <input
                          type="checkbox"
                          checked={matrix[selectedRole]?.[mod.id]?.manage ?? false}
                          onChange={() => handleTogglePermission(selectedRole, mod.id, "manage")}
                          className="w-4 h-4 text-blue-600 rounded border-gray-300 focus:ring-blue-500 cursor-pointer"
                        />
                      </label>
                    ) : (
                      <label className="flex items-center justify-between p-2 rounded-xl bg-gray-50 dark:bg-slate-800/60 cursor-pointer">
                        <span className="text-xs font-medium text-gray-700 dark:text-slate-300">{mod.writeLabel}</span>
                        <input
                          type="checkbox"
                          checked={matrix[selectedRole]?.[mod.id]?.write ?? true}
                          onChange={() => handleTogglePermission(selectedRole, mod.id, "write")}
                          className="w-4 h-4 text-blue-600 rounded border-gray-300 focus:ring-blue-500 cursor-pointer"
                        />
                      </label>
                    )}

                    {mod.specialKey && (
                      <label className="flex items-center justify-between p-2 rounded-xl bg-blue-50/60 dark:bg-blue-950/40 cursor-pointer">
                        <span className="text-xs font-semibold text-blue-700 dark:text-blue-300">{mod.specialLabel}</span>
                        <input
                          type="checkbox"
                          checked={matrix[selectedRole]?.[mod.id]?.[mod.specialKey] ?? false}
                          onChange={() => handleTogglePermission(selectedRole, mod.id, mod.specialKey)}
                          className="w-4 h-4 text-blue-600 rounded border-gray-300 focus:ring-blue-500 cursor-pointer"
                        />
                      </label>
                    )}
                  </div>
                </div>
              ))}
            </div>

            {/* Desktop Table (hidden md:block) */}
            <div className="hidden md:block overflow-x-auto rounded-xl border border-gray-100">
              <table className="w-full text-left text-sm text-gray-600">
                <thead className="bg-gray-50 text-gray-700 text-xs uppercase font-semibold">
                  <tr>
                    <th className="px-5 py-3">Modul Aplikasi</th>
                    <th className="px-5 py-3">Deskripsi Fitur</th>
                    <th className="px-5 py-3 text-center">Lihat Data (Read)</th>
                    <th className="px-5 py-3 text-center">Kelola / Edit / Hapus</th>
                    <th className="px-5 py-3 text-center">Fitur Khusus</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100 text-xs">
                  {/* Modul 1: Jadwal Pelajaran */}
                  <tr className="hover:bg-gray-50/50">
                    <td className="px-5 py-3.5 font-bold text-gray-900">Jadwal Pelajaran</td>
                    <td className="px-5 py-3.5 text-gray-500">Melihat & mengelola jadwal pelajaran per kelas/guru</td>
                    <td className="px-5 py-3.5 text-center">
                      <input
                        type="checkbox"
                        checked={matrix[selectedRole]?.kbm?.read ?? true}
                        onChange={() => handleTogglePermission(selectedRole, "kbm", "read")}
                        className="w-4 h-4 text-blue-600 rounded border-gray-300 focus:ring-blue-500 cursor-pointer"
                      />
                    </td>
                    <td className="px-5 py-3.5 text-center">
                      <input
                        type="checkbox"
                        checked={matrix[selectedRole]?.kbm?.manage ?? false}
                        onChange={() => handleTogglePermission(selectedRole, "kbm", "manage")}
                        className="w-4 h-4 text-blue-600 rounded border-gray-300 focus:ring-blue-500 cursor-pointer"
                      />
                    </td>
                    <td className="px-5 py-3.5 text-center">
                      <label className="inline-flex items-center gap-1.5 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={matrix[selectedRole]?.kbm?.import ?? false}
                          onChange={() => handleTogglePermission(selectedRole, "kbm", "import")}
                          className="w-4 h-4 text-blue-600 rounded border-gray-300 focus:ring-blue-500 cursor-pointer"
                        />
                        <span className="text-[11px] font-semibold text-gray-700">Import Excel</span>
                      </label>
                    </td>
                  </tr>

                  {/* Modul 2: Jadwal Guru Piket */}
                  <tr className="hover:bg-gray-50/50">
                    <td className="px-5 py-3.5 font-bold text-gray-900">Jadwal Guru Piket</td>
                    <td className="px-5 py-3.5 text-gray-500">Melihat jadwal piket & terbitkan surat dispensasi</td>
                    <td className="px-5 py-3.5 text-center">
                      <input
                        type="checkbox"
                        checked={matrix[selectedRole]?.piket?.read ?? true}
                        onChange={() => handleTogglePermission(selectedRole, "piket", "read")}
                        className="w-4 h-4 text-blue-600 rounded border-gray-300 focus:ring-blue-500 cursor-pointer"
                      />
                    </td>
                    <td className="px-5 py-3.5 text-center">
                      <input
                        type="checkbox"
                        checked={matrix[selectedRole]?.piket?.manage ?? false}
                        onChange={() => handleTogglePermission(selectedRole, "piket", "manage")}
                        className="w-4 h-4 text-blue-600 rounded border-gray-300 focus:ring-blue-500 cursor-pointer"
                      />
                    </td>
                    <td className="px-5 py-3.5 text-center">
                      <label className="inline-flex items-center gap-1.5 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={matrix[selectedRole]?.piket?.dispensasi ?? false}
                          onChange={() => handleTogglePermission(selectedRole, "piket", "dispensasi")}
                          className="w-4 h-4 text-blue-600 rounded border-gray-300 focus:ring-blue-500 cursor-pointer"
                        />
                        <span className="text-[11px] font-semibold text-gray-700">Terbitkan Dispensasi</span>
                      </label>
                    </td>
                  </tr>

                  {/* Modul 3: Bimbingan Konseling (BK) */}
                  <tr className="hover:bg-gray-50/50">
                    <td className="px-5 py-3.5 font-bold text-gray-900">Bimbingan Konseling (BK)</td>
                    <td className="px-5 py-3.5 text-gray-500">Kelola jurnal konseling, SP, & panggilan ortu</td>
                    <td className="px-5 py-3.5 text-center">
                      <input
                        type="checkbox"
                        checked={matrix[selectedRole]?.bk?.read ?? true}
                        onChange={() => handleTogglePermission(selectedRole, "bk", "read")}
                        className="w-4 h-4 text-blue-600 rounded border-gray-300 focus:ring-blue-500 cursor-pointer"
                      />
                    </td>
                    <td className="px-5 py-3.5 text-center">
                      <input
                        type="checkbox"
                        checked={matrix[selectedRole]?.bk?.manage ?? false}
                        onChange={() => handleTogglePermission(selectedRole, "bk", "manage")}
                        className="w-4 h-4 text-blue-600 rounded border-gray-300 focus:ring-blue-500 cursor-pointer"
                      />
                    </td>
                    <td className="px-5 py-3.5 text-center">
                      <label className="inline-flex items-center gap-1.5 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={matrix[selectedRole]?.bk?.panggilanOrtu ?? false}
                          onChange={() => handleTogglePermission(selectedRole, "bk", "panggilanOrtu")}
                          className="w-4 h-4 text-blue-600 rounded border-gray-300 focus:ring-blue-500 cursor-pointer"
                        />
                        <span className="text-[11px] font-semibold text-gray-700">Surat Ortu</span>
                      </label>
                    </td>
                  </tr>

                  {/* Modul 4: Catatan Pelanggaran Siswa */}
                  <tr className="hover:bg-gray-50/50">
                    <td className="px-5 py-3.5 font-bold text-gray-900">Catatan Pelanggaran Siswa</td>
                    <td className="px-5 py-3.5 text-gray-500">Lapor pelanggaran, kelola poin & status SP</td>
                    <td className="px-5 py-3.5 text-center">
                      <input
                        type="checkbox"
                        checked={matrix[selectedRole]?.pelanggaran?.read ?? true}
                        onChange={() => handleTogglePermission(selectedRole, "pelanggaran", "read")}
                        className="w-4 h-4 text-blue-600 rounded border-gray-300 focus:ring-blue-500 cursor-pointer"
                      />
                    </td>
                    <td className="px-5 py-3.5 text-center">
                      <input
                        type="checkbox"
                        checked={matrix[selectedRole]?.pelanggaran?.manage ?? false}
                        onChange={() => handleTogglePermission(selectedRole, "pelanggaran", "manage")}
                        className="w-4 h-4 text-blue-600 rounded border-gray-300 focus:ring-blue-500 cursor-pointer"
                      />
                    </td>
                    <td className="px-5 py-3.5 text-center">
                      <label className="inline-flex items-center gap-1.5 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={matrix[selectedRole]?.pelanggaran?.report ?? true}
                          onChange={() => handleTogglePermission(selectedRole, "pelanggaran", "report")}
                          className="w-4 h-4 text-blue-600 rounded border-gray-300 focus:ring-blue-500 cursor-pointer"
                        />
                        <span className="text-[11px] font-semibold text-gray-700">Lapor Pelanggaran</span>
                      </label>
                    </td>
                  </tr>

                  {/* Modul 5: Absensi Siswa */}
                  <tr className="hover:bg-gray-50/50">
                    <td className="px-5 py-3.5 font-bold text-gray-900">Absensi Siswa Harian</td>
                    <td className="px-5 py-3.5 text-gray-500">Input presensi Hadir, Sakit, Izin, Alpa per Jam</td>
                    <td className="px-5 py-3.5 text-center">
                      <input
                        type="checkbox"
                        checked={matrix[selectedRole]?.absensi?.read ?? true}
                        onChange={() => handleTogglePermission(selectedRole, "absensi", "read")}
                        className="w-4 h-4 text-blue-600 rounded border-gray-300 focus:ring-blue-500 cursor-pointer"
                      />
                    </td>
                    <td className="px-5 py-3.5 text-center" colSpan={2}>
                      <label className="inline-flex items-center gap-1.5 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={matrix[selectedRole]?.absensi?.write ?? true}
                          onChange={() => handleTogglePermission(selectedRole, "absensi", "write")}
                          className="w-4 h-4 text-blue-600 rounded border-gray-300 focus:ring-blue-500 cursor-pointer"
                        />
                        <span className="text-[11px] font-semibold text-gray-700">Input & Edit Absensi</span>
                      </label>
                    </td>
                  </tr>

                  {/* Modul 6: Jurnal Guru */}
                  <tr className="hover:bg-gray-50/50">
                    <td className="px-5 py-3.5 font-bold text-gray-900">Jurnal Mengajar Guru</td>
                    <td className="px-5 py-3.5 text-gray-500">Mengisi jurnal KBM harian & materi pelajaran</td>
                    <td className="px-5 py-3.5 text-center">
                      <input
                        type="checkbox"
                        checked={matrix[selectedRole]?.jurnal?.read ?? true}
                        onChange={() => handleTogglePermission(selectedRole, "jurnal", "read")}
                        className="w-4 h-4 text-blue-600 rounded border-gray-300 focus:ring-blue-500 cursor-pointer"
                      />
                    </td>
                    <td className="px-5 py-3.5 text-center" colSpan={2}>
                      <label className="inline-flex items-center gap-1.5 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={matrix[selectedRole]?.jurnal?.write ?? true}
                          onChange={() => handleTogglePermission(selectedRole, "jurnal", "write")}
                          className="w-4 h-4 text-blue-600 rounded border-gray-300 focus:ring-blue-500 cursor-pointer"
                        />
                        <span className="text-[11px] font-semibold text-gray-700">Input & Edit Jurnal</span>
                      </label>
                    </td>
                  </tr>

                  {/* Modul 7: Input Nilai Siswa */}
                  <tr className="hover:bg-gray-50/50">
                    <td className="px-5 py-3.5 font-bold text-gray-900">Input Nilai Siswa</td>
                    <td className="px-5 py-3.5 text-gray-500">Input nilai harian, tugas, PTS, & PAS siswa</td>
                    <td className="px-5 py-3.5 text-center">
                      <input
                        type="checkbox"
                        checked={matrix[selectedRole]?.nilai?.read ?? true}
                        onChange={() => handleTogglePermission(selectedRole, "nilai", "read")}
                        className="w-4 h-4 text-blue-600 rounded border-gray-300 focus:ring-blue-500 cursor-pointer"
                      />
                    </td>
                    <td className="px-5 py-3.5 text-center" colSpan={2}>
                      <label className="inline-flex items-center gap-1.5 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={matrix[selectedRole]?.nilai?.write ?? true}
                          onChange={() => handleTogglePermission(selectedRole, "nilai", "write")}
                          className="w-4 h-4 text-blue-600 rounded border-gray-300 focus:ring-blue-500 cursor-pointer"
                        />
                        <span className="text-[11px] font-semibold text-gray-700">Input & Edit Nilai</span>
                      </label>
                    </td>
                  </tr>
                  
                  {/* Modul 8: Ekstrakurikuler */}
                  <tr className="hover:bg-gray-50/50">
                    <td className="px-5 py-3.5 font-bold text-gray-900">Ekstrakurikuler</td>
                    <td className="px-5 py-3.5 text-gray-500">Melihat, kelola ekstra, dan input nilai ekstra</td>
                    <td className="px-5 py-3.5 text-center">
                      <input
                        type="checkbox"
                        checked={matrix[selectedRole]?.ekstra?.read ?? true}
                        onChange={() => handleTogglePermission(selectedRole, "ekstra", "read")}
                        className="w-4 h-4 text-blue-600 rounded border-gray-300 focus:ring-blue-500 cursor-pointer"
                      />
                    </td>
                    <td className="px-5 py-3.5 text-center">
                      <input
                        type="checkbox"
                        checked={matrix[selectedRole]?.ekstra?.manage ?? false}
                        onChange={() => handleTogglePermission(selectedRole, "ekstra", "manage")}
                        className="w-4 h-4 text-blue-600 rounded border-gray-300 focus:ring-blue-500 cursor-pointer"
                      />
                    </td>
                    <td className="px-5 py-3.5 text-center">
                      <label className="inline-flex items-center gap-1.5 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={matrix[selectedRole]?.ekstra?.nilai ?? false}
                          onChange={() => handleTogglePermission(selectedRole, "ekstra", "nilai")}
                          className="w-4 h-4 text-blue-600 rounded border-gray-300 focus:ring-blue-500 cursor-pointer"
                        />
                        <span className="text-[11px] font-semibold text-gray-700">Input Nilai Ekstra</span>
                      </label>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* Modal Edit Master Data */}
      <EditMasterModal
        type={editModal.type}
        item={editModal.item}
        jurusans={jurusans}
        onClose={() => setEditModal({ type: null, item: null })}
      />
    </div>
  );
}

"use client";

import { useState } from "react";
import { Megaphone, Plus, Bell, Trash2, CheckCheck, Info, Calendar, AlertTriangle, ExternalLink, Loader2, Send } from "lucide-react";
import Link from "next/link";
import { createNotifikasi, deleteNotifikasi, markAllNotifikasiAsRead } from "@/app/actions/notifikasi";
import { toast } from "sonner";

interface NotifikasiClientProps {
  notifikasiList: any[];
  userRole: string;
  userId?: string;
  currentNama?: string;
}

export function NotifikasiClient({
  notifikasiList,
  userRole,
  userId,
  currentNama,
}: NotifikasiClientProps) {
  const canBroadcast = ["ADMIN", "KEPALA_SEKOLAH", "WAKIL_KEPALA_SEKOLAH", "GURU_BK"].includes(userRole);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [loading, setLoading] = useState(false);

  // Form State
  const [judul, setJudul] = useState("");
  const [pesan, setPesan] = useState("");
  const [kategori, setKategori] = useState("PENGUMUMAN");
  const [targetRole, setTargetRole] = useState("ALL");
  const [link, setLink] = useState("");

  const handleOpenModal = () => {
    setJudul("");
    setPesan("");
    setKategori("PENGUMUMAN");
    setTargetRole("ALL");
    setLink("");
    setIsModalOpen(true);
  };

  const handleBroadcast = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!judul || !pesan) {
      toast.warning("Harap isi judul dan isi pesan pengumuman!");
      return;
    }

    setLoading(true);
    const res = await createNotifikasi({
      judul,
      pesan,
      kategori,
      targetRole,
      link,
      senderNama: currentNama || "Pihak Sekolah",
    });
    setLoading(false);

    if (res.error) {
      toast.error(res.error);
    } else {
      setIsModalOpen(false);
      toast.success("Pengumuman sekolah berhasil disiarkan secara global!");
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Hapus pengumuman ini dari sistem?")) return;
    setLoading(true);
    const res = await deleteNotifikasi(id);
    setLoading(false);
    if (res.error) toast.error(res.error);
  };

  const handleMarkAllRead = async () => {
    if (userId) {
      await markAllNotifikasiAsRead(userId);
      toast("Semua notifikasi telah ditandai dibaca.");
    }
  };

  const getCategoryBadge = (kat: string) => {
    switch (kat) {
      case "PERINGATAN":
        return <span className="px-2.5 py-0.5 bg-rose-100 text-rose-700 text-xs font-bold rounded-full">Peringatan</span>;
      case "JADWAL":
        return <span className="px-2.5 py-0.5 bg-amber-100 text-amber-700 text-xs font-bold rounded-full">Jadwal / Agenda</span>;
      case "INFO":
        return <span className="px-2.5 py-0.5 bg-blue-100 text-blue-700 text-xs font-bold rounded-full">Informasi</span>;
      default:
        return <span className="px-2.5 py-0.5 bg-blue-100 text-blue-700 text-xs font-bold rounded-full">Pengumuman</span>;
    }
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
            <Megaphone className="text-blue-600 dark:text-blue-400" size={28} />
            Pusat Pengumuman & Notifikasi Global
          </h1>
          <p className="text-gray-500 dark:text-slate-400 text-sm mt-1">
            Informasi penting, agenda kegiatan, serta pemberitahuan resmi sekolah secara real-time.
          </p>
        </div>

        <div className="flex items-center gap-2.5 w-full sm:w-auto">
          {userId && (
            <button
              onClick={handleMarkAllRead}
              className="px-3.5 py-2 bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-700 text-gray-700 dark:text-slate-200 rounded-xl hover:bg-gray-50 text-xs font-semibold flex items-center gap-1.5 shadow-sm"
            >
              <CheckCheck size={16} />
              Tandai Semua Dibaca
            </button>
          )}

          {canBroadcast && (
            <button
              onClick={handleOpenModal}
              className="px-4 py-2 bg-blue-600 text-white rounded-xl hover:bg-blue-700 text-xs font-bold flex items-center gap-2 shadow-sm shadow-blue-200"
            >
              <Send size={15} />
              Siarkan Pengumuman Baru
            </button>
          )}
        </div>
      </div>

      {/* List Pengumuman */}
      <div className="space-y-3">
        {notifikasiList.length === 0 ? (
          <div className="bg-white dark:bg-slate-900 rounded-2xl p-12 text-center border border-gray-100 dark:border-slate-800 text-gray-400">
            Belum ada pengumuman global yang disiarkan.
          </div>
        ) : (
          notifikasiList.map((n) => {
            const isRead = userId ? n.readBy.includes(userId) : false;
            return (
              <div
                key={n.id}
                className={`bg-white dark:bg-slate-900 rounded-2xl border p-5 space-y-3 transition-all ${
                  !isRead
                    ? "border-blue-300 dark:border-blue-800 shadow-md ring-1 ring-blue-200 dark:ring-blue-900/50"
                    : "border-gray-100 dark:border-slate-800 shadow-sm"
                }`}
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    {getCategoryBadge(n.kategori)}
                    <h3 className="text-base font-bold text-gray-900 dark:text-white">{n.judul}</h3>
                  </div>

                  <div className="flex items-center gap-3 text-xs text-gray-400">
                    <span>
                      {new Date(n.createdAt).toLocaleDateString("id-ID", {
                        weekday: "long",
                        day: "numeric",
                        month: "long",
                        year: "numeric",
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                    </span>
                    {canBroadcast && (
                      <button
                        onClick={() => handleDelete(n.id)}
                        className="text-gray-400 hover:text-rose-600 transition-colors p-1"
                        title="Hapus Pengumuman"
                      >
                        <Trash2 size={15} />
                      </button>
                    )}
                  </div>
                </div>

                <p className="text-sm text-gray-700 dark:text-slate-300 leading-relaxed font-normal">
                  {n.pesan}
                </p>

                <div className="flex items-center justify-between pt-2 border-t border-gray-100 dark:border-slate-800 text-xs">
                  <span className="font-semibold text-gray-500 dark:text-slate-400">
                    Disiarkan oleh: <span className="text-blue-600 dark:text-blue-400">{n.senderNama || "Pihak Sekolah"}</span>
                    {n.targetRole !== "ALL" && ` (Target: ${n.targetRole})`}
                  </span>

                  {n.link && (
                    <Link
                      href={n.link}
                      className="text-blue-600 dark:text-blue-400 font-bold hover:underline flex items-center gap-1"
                    >
                      Buka Modul Terkait <ExternalLink size={14} />
                    </Link>
                  )}
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Modal Siarkan Pengumuman Baru */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 rounded-2xl p-6 max-w-lg w-full shadow-2xl space-y-4">
            <h3 className="text-lg font-bold text-gray-900 dark:text-white flex items-center gap-2">
              <Send className="text-blue-600" size={20} />
              Siarkan Pengumuman Sekolah Baru
            </h3>

            <form onSubmit={handleBroadcast} className="space-y-3">
              <div>
                <label className="block text-xs font-semibold text-gray-700 dark:text-slate-300 mb-1">Judul Pengumuman / Informasi</label>
                <input
                  type="text"
                  required
                  placeholder="Misal: Perubahan Jam KBM Jumat atau Upacara Bendera"
                  value={judul}
                  onChange={(e) => setJudul(e.target.value)}
                  className="w-full px-3.5 py-2 bg-gray-50 dark:bg-slate-800 border border-gray-200 rounded-xl text-sm font-semibold"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-gray-700 dark:text-slate-300 mb-1">Kategori Notifikasi</label>
                  <select
                    value={kategori}
                    onChange={(e) => setKategori(e.target.value)}
                    className="w-full px-3.5 py-2 bg-gray-50 dark:bg-slate-800 border border-gray-200 rounded-xl text-xs font-bold"
                  >
                    <option value="PENGUMUMAN">📌 Pengumuman Resmi</option>
                    <option value="JADWAL">📅 Jadwal & Agenda</option>
                    <option value="INFO">ℹ️ Informasi Umum</option>
                    <option value="PERINGATAN">⚠️ Peringatan Penting</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-gray-700 dark:text-slate-300 mb-1">Target Peran (Target Audience)</label>
                  <select
                    value={targetRole}
                    onChange={(e) => setTargetRole(e.target.value)}
                    className="w-full px-3.5 py-2 bg-gray-50 dark:bg-slate-800 border border-gray-200 rounded-xl text-xs font-bold"
                  >
                    <option value="ALL">🌐 Semua User Aplikasi</option>
                    <option value="GURU">👨‍🏫 Khusus Guru Pengampu</option>
                    <option value="WALI_KELAS">📋 Khusus Wali Kelas</option>
                    <option value="GURU_BK">💚 Khusus Guru BK</option>
                    <option value="WAKIL_KEPALA_SEKOLAH">🏆 Khusus Wakasek</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-700 dark:text-slate-300 mb-1">Isi Pesan Pengumuman</label>
                <textarea
                  rows={4}
                  required
                  placeholder="Ketik isi pengumuman yang akan diterima seluruh user..."
                  value={pesan}
                  onChange={(e) => setPesan(e.target.value)}
                  className="w-full px-3.5 py-2 bg-gray-50 dark:bg-slate-800 border border-gray-200 rounded-xl text-xs leading-relaxed"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-700 dark:text-slate-300 mb-1">Tautan Tautan Terkait (Opsional)</label>
                <input
                  type="text"
                  placeholder="Misal: /dashboard/jadwal atau /dashboard/bk"
                  value={link}
                  onChange={(e) => setLink(e.target.value)}
                  className="w-full px-3.5 py-2 bg-gray-50 dark:bg-slate-800 border border-gray-200 rounded-xl text-xs"
                />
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
                  Siarkan Pengumuman
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

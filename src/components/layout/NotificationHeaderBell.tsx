"use client";

import { useState, useEffect } from "react";
import { Bell, CheckCheck, Megaphone, Info, Calendar, AlertTriangle, ExternalLink, X } from "lucide-react";
import Link from "next/link";
import { getNotifikasiForUser, markNotifikasiAsRead, markAllNotifikasiAsRead } from "@/app/actions/notifikasi";
import { useSession } from "next-auth/react";

export function NotificationHeaderBell() {
  const { data: session } = useSession();
  const userId = session?.user?.id;
  const userRole = session?.user?.role || "GURU";

  const [isOpen, setIsOpen] = useState(false);
  const [notifs, setNotifs] = useState<any[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);

  const fetchNotifs = async () => {
    const res = await getNotifikasiForUser(userId, userRole);
    setNotifs(res.notifs || []);
    setUnreadCount(res.unreadCount || 0);
  };

  useEffect(() => {
    if (!userId) return; // Jangan fetch jika belum ada session
    fetchNotifs();
    const interval = setInterval(fetchNotifs, 60000); // Polling 60 detik (cukup untuk notifikasi)
    return () => clearInterval(interval);
  }, [userId, userRole]);

  const handleMarkAsRead = async (notifId: string, link?: string) => {
    if (userId) {
      await markNotifikasiAsRead(notifId, userId);
      fetchNotifs();
    }
    setIsOpen(false);
  };

  const handleMarkAllRead = async () => {
    if (userId) {
      await markAllNotifikasiAsRead(userId);
      fetchNotifs();
    }
  };

  const getCategoryIcon = (kat: string) => {
    switch (kat) {
      case "PERINGATAN":
        return <AlertTriangle size={15} className="text-rose-500" />;
      case "JADWAL":
        return <Calendar size={15} className="text-amber-500" />;
      case "INFO":
        return <Info size={15} className="text-blue-500" />;
      default:
        return <Megaphone size={15} className="text-blue-500" />;
    }
  };

  return (
    <div className="relative">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="p-2 rounded-full text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors relative active:scale-95"
        title="Pusat Notifikasi & Pengumuman Global"
        aria-label="Pusat Notifikasi"
      >
        <Bell size={19} />
        {unreadCount > 0 && (
          <span className="absolute top-1 right-1 w-4 h-4 bg-rose-600 text-white rounded-full text-[10px] font-bold flex items-center justify-center animate-pulse">
            {unreadCount > 9 ? "9+" : unreadCount}
          </span>
        )}
      </button>

      {isOpen && (
        <>
          {/* Mobile backdrop */}
          <div 
            className="fixed inset-0 z-40 bg-black/20 sm:hidden"
            onClick={() => setIsOpen(false)}
          />

          <div className="fixed sm:absolute right-3 sm:right-0 top-16 sm:top-auto sm:mt-2 w-[calc(100vw-24px)] max-w-[360px] sm:w-96 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl sm:rounded-3xl shadow-2xl z-50 overflow-hidden animate-in fade-in slide-in-from-top-2 duration-200">
            {/* Header Dropdown */}
            <div className="p-4 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Megaphone size={17} className="text-blue-600 dark:text-blue-400" />
                <h3 className="font-bold text-xs sm:text-sm text-slate-900 dark:text-slate-100">Pengumuman & Notifikasi</h3>
              </div>

              <div className="flex items-center gap-2">
                {unreadCount > 0 && (
                  <button
                    onClick={handleMarkAllRead}
                    className="text-xs text-blue-600 dark:text-blue-400 hover:underline flex items-center gap-1 font-semibold"
                  >
                    <CheckCheck size={14} />
                    Dibaca
                  </button>
                )}
                <button
                  onClick={() => setIsOpen(false)}
                  className="p-1 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 rounded-full"
                >
                  <X size={16} />
                </button>
              </div>
            </div>

          {/* List Notifikasi */}
          <div className="max-h-80 overflow-y-auto divide-y divide-slate-100 dark:divide-slate-800">
            {notifs.length === 0 ? (
              <div className="p-8 text-center text-xs text-slate-400">
                Belum ada notifikasi atau pengumuman sekolah.
              </div>
            ) : (
              notifs.map((n) => {
                const isRead = userId ? n.readBy.includes(userId) : false;
                return (
                  <div
                    key={n.id}
                    onClick={() => handleMarkAsRead(n.id, n.link)}
                    className={`p-3.5 hover:bg-slate-50 dark:hover:bg-slate-800/60 transition-colors cursor-pointer space-y-1.5 ${
                      !isRead ? "bg-blue-50/40 dark:bg-blue-950/20" : ""
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-1.5 font-bold text-xs text-slate-900 dark:text-slate-100">
                        {getCategoryIcon(n.kategori)}
                        <span className="truncate max-w-[200px]">{n.judul}</span>
                      </div>

                      <span className="text-[10px] text-slate-400 whitespace-nowrap">
                        {new Date(n.createdAt).toLocaleDateString("id-ID", {
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
                      </span>
                    </div>

                    <p className="text-xs text-slate-600 dark:text-slate-300 line-clamp-2 leading-relaxed">
                      {n.pesan}
                    </p>

                    <div className="flex items-center justify-between pt-1">
                      <span className="text-[10px] font-semibold text-slate-400">
                        {n.senderNama || "Pihak Sekolah"}
                      </span>

                      {n.link && (
                        <Link
                          href={n.link}
                          className="text-[11px] text-blue-600 dark:text-blue-400 font-bold flex items-center gap-0.5 hover:underline"
                        >
                          Buka Link <ExternalLink size={11} />
                        </Link>
                      )}
                    </div>
                  </div>
                );
              })
            )}
          </div>

          {/* Footer Dropdown */}
          <div className="p-3 bg-slate-50 dark:bg-slate-800/50 border-t border-slate-100 dark:border-slate-800 text-center">
            <Link
              href="/dashboard/notifikasi"
              onClick={() => setIsOpen(false)}
              className="text-xs font-bold text-blue-600 dark:text-blue-400 hover:underline"
            >
              Lihat Semua Pusat Pengumuman & Notifikasi →
            </Link>
          </div>
        </div>
        </>
      )}
    </div>
  );
}

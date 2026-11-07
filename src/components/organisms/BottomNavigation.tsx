"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { 
  Home, 
  CalendarCheck, 
  FileText, 
  Award, 
  LayoutGrid, 
  Users, 
  GraduationCap, 
  Calendar, 
  FileEdit, 
  HeartHandshake, 
  AlertOctagon, 
  Trophy, 
  Bell, 
  UserCheck, 
  Settings, 
  Lock, 
  ChevronRight 
} from "lucide-react";
import { BottomSheet } from "./BottomSheet";

export const BottomNavigation = ({ role }: { role?: string }) => {
  const pathname = usePathname();
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  const mainNavItems = [
    { name: "Beranda", href: "/dashboard", icon: Home },
    { name: "Absensi", href: "/dashboard/absensi", icon: CalendarCheck },
    { name: "Jurnal", href: "/dashboard/jurnal", icon: FileText },
    { name: "Kesiswaan", href: "/dashboard/kesiswaan", icon: Award },
  ];

  const quickFeatureList = [
    { name: "Data Siswa", href: "/dashboard/siswa", icon: Users, desc: "Database & rombel", color: "text-blue-600 bg-blue-50 dark:bg-blue-950/60 dark:text-blue-300" },
    { name: "Data Guru", href: "/dashboard/guru", icon: GraduationCap, desc: "Daftar pengajar & staf", color: "text-indigo-600 bg-indigo-50 dark:bg-indigo-950/60 dark:text-indigo-300" },
    { name: "Jadwal Pelajaran", href: "/dashboard/jadwal", icon: Calendar, desc: "Alokasi jam KBM", color: "text-cyan-600 bg-cyan-50 dark:bg-cyan-950/60 dark:text-cyan-300" },
    { name: "Input Nilai", href: "/dashboard/nilai", icon: FileEdit, desc: "Asesmen & rapor", color: "text-emerald-600 bg-emerald-50 dark:bg-emerald-950/60 dark:text-emerald-300" },
    { name: "Bimbingan (BK)", href: "/dashboard/bk", icon: HeartHandshake, desc: "Konseling & pembinaan", color: "text-teal-600 bg-teal-50 dark:bg-teal-950/60 dark:text-teal-300" },
    { name: "Pelanggaran Siswa", href: "/dashboard/pelanggaran", icon: AlertOctagon, desc: "Poin & sanksi", color: "text-rose-600 bg-rose-50 dark:bg-rose-950/60 dark:text-rose-300" },
    { name: "Ekstrakurikuler", href: "/dashboard/ekstra", icon: Trophy, desc: "Kegiatan bakat minat", color: "text-amber-600 bg-amber-50 dark:bg-amber-950/60 dark:text-amber-300" },
    { name: "Rekap Presensi", href: "/dashboard/absensi/rekap", icon: CalendarCheck, desc: "Laporan kehadiran", color: "text-sky-600 bg-sky-50 dark:bg-sky-950/60 dark:text-sky-300" },
    { name: "Rekap Jurnal", href: "/dashboard/jurnal/rekap", icon: FileText, desc: "Catatan KBM berkala", color: "text-violet-600 bg-violet-50 dark:bg-violet-950/60 dark:text-violet-300" },
    { name: "Pusat Notifikasi", href: "/dashboard/notifikasi", icon: Bell, desc: "Siaran pengumuman", color: "text-orange-600 bg-orange-50 dark:bg-orange-950/60 dark:text-orange-300" },
    { name: "Profil Saya", href: "/dashboard/profil", icon: UserCheck, desc: "Biodata & akun", color: "text-slate-600 bg-slate-100 dark:bg-slate-800 dark:text-slate-300" },
    { name: "Ubah Password", href: "/dashboard/ubah-password", icon: Lock, desc: "Keamanan sandi", color: "text-gray-600 bg-gray-100 dark:bg-slate-800 dark:text-slate-300" },
  ];

  if (role === "ADMIN") {
    quickFeatureList.push({
      name: "Pengaturan Sekolah",
      href: "/dashboard/pengaturan",
      icon: Settings,
      desc: "Konfigurasi sistem",
      color: "text-purple-600 bg-purple-50 dark:bg-purple-950/60 dark:text-purple-300",
    });
  }

  // Cek apakah halaman saat ini adalah bagian dari menu utama
  const isAnySubmenuActive = !mainNavItems.some((item) => 
    pathname === item.href || (item.href !== "/dashboard" && pathname?.startsWith(item.href))
  );

  return (
    <>
      {/* Material Design 3 Navigation Bar (Mobile First - 80px / h-20) */}
      <nav 
        className="fixed bottom-0 left-0 right-0 z-50 bg-white/95 dark:bg-slate-900/95 backdrop-blur-xl border-t border-slate-200/80 dark:border-slate-800 sm:hidden shadow-lg transition-colors"
        style={{ paddingBottom: "env(safe-area-inset-bottom, 0px)" }}
        aria-label="Navigasi Utama Ponsel"
      >
        <ul className="flex items-center justify-around h-20 px-1">
          {mainNavItems.map((item) => {
            const isActive = pathname === item.href || (item.href !== "/dashboard" && pathname?.startsWith(item.href));
            const Icon = item.icon;

            return (
              <li key={item.name} className="flex-1">
                <Link 
                  href={item.href}
                  className="flex flex-col items-center justify-center w-full h-full py-1 group focus:outline-none select-none"
                  aria-label={item.name}
                >
                  {/* M3 Active Indicator Pill */}
                  <div className={`w-14 h-8 rounded-full flex items-center justify-center transition-all duration-300 ${
                    isActive 
                      ? "bg-blue-100 text-blue-900 dark:bg-blue-600/30 dark:text-blue-300 shadow-xs" 
                      : "text-slate-500 group-hover:text-slate-900 dark:text-slate-400 dark:group-hover:text-slate-100 group-active:scale-95"
                  }`}>
                    <Icon size={20} strokeWidth={isActive ? 2.5 : 2} />
                  </div>
                  <span className={`text-[11px] font-medium mt-1 transition-colors ${
                    isActive 
                      ? "text-blue-700 dark:text-blue-300 font-bold" 
                      : "text-slate-600 dark:text-slate-400"
                  }`}>
                    {item.name}
                  </span>
                </Link>
              </li>
            );
          })}

          {/* Tombol Menu Lainnya (M3 Action Drawer Button) */}
          <li className="flex-1">
            <button
              onClick={() => setIsMenuOpen(true)}
              className="flex flex-col items-center justify-center w-full h-full py-1 group focus:outline-none select-none"
              aria-label="Semua Menu"
            >
              <div className={`w-14 h-8 rounded-full flex items-center justify-center transition-all duration-300 ${
                isAnySubmenuActive || isMenuOpen
                  ? "bg-blue-100 text-blue-900 dark:bg-blue-600/30 dark:text-blue-300 shadow-xs"
                  : "text-slate-500 group-hover:text-slate-900 dark:text-slate-400 dark:group-hover:text-slate-100 group-active:scale-95"
              }`}>
                <LayoutGrid size={20} strokeWidth={isAnySubmenuActive || isMenuOpen ? 2.5 : 2} />
              </div>
              <span className={`text-[11px] font-medium mt-1 transition-colors ${
                isAnySubmenuActive || isMenuOpen
                  ? "text-blue-700 dark:text-blue-300 font-bold" 
                  : "text-slate-600 dark:text-slate-400"
              }`}>
                Menu
              </span>
            </button>
          </li>
        </ul>
      </nav>

      {/* Material Design 3 Modal Bottom Sheet - Akses Cepat Semua Fitur */}
      <BottomSheet
        isOpen={isMenuOpen}
        onClose={() => setIsMenuOpen(false)}
        title="Menu Layanan SIMAS"
      >
        <div className="space-y-4">
          <p className="text-xs text-slate-500 dark:text-slate-400 px-1">
            Pilih modul sekolah untuk navigasi cepat:
          </p>

          <div className="grid grid-cols-2 gap-2.5 max-h-[60vh] overflow-y-auto pr-1">
            {quickFeatureList.map((feature) => {
              const isFeatureActive = pathname?.startsWith(feature.href);
              const FeatureIcon = feature.icon;

              return (
                <Link
                  key={feature.name}
                  href={feature.href}
                  onClick={() => setIsMenuOpen(false)}
                  className={`p-3 rounded-2xl border transition-all flex flex-col justify-between group active:scale-[0.98] ${
                    isFeatureActive
                      ? "bg-blue-50/80 border-blue-200 dark:bg-blue-950/60 dark:border-blue-900/60 shadow-xs"
                      : "bg-slate-50/70 dark:bg-slate-800/50 border-slate-200/70 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700"
                  }`}
                >
                  <div className="flex items-start justify-between mb-2">
                    <div className={`p-2 rounded-xl ${feature.color}`}>
                      <FeatureIcon size={18} />
                    </div>
                    <ChevronRight size={14} className="text-slate-400 group-hover:translate-x-0.5 transition-transform" />
                  </div>
                  <div>
                    <h3 className="text-xs font-bold text-slate-900 dark:text-white line-clamp-1">
                      {feature.name}
                    </h3>
                    <p className="text-[10px] text-slate-500 dark:text-slate-400 line-clamp-1 mt-0.5">
                      {feature.desc}
                    </p>
                  </div>
                </Link>
              );
            })}
          </div>
        </div>
      </BottomSheet>
    </>
  );
};

"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { 
  LayoutDashboard, 
  Users, 
  GraduationCap, 
  Calendar, 
  Clock, 
  BookOpen, 
  FileEdit, 
  Settings, 
  LogOut, 
  Menu, 
  X, 
  UserCheck, 
  HeartHandshake, 
  Award, 
  AlertOctagon, 
  Bell, 
  Trophy 
} from "lucide-react";
import { signOut, useSession } from "next-auth/react";
import { useState, useEffect } from "react";
import { getPengaturanSekolah } from "@/app/actions/pengaturan";

const getMenuItems = (role: string, perms: Record<string, Record<string, boolean>>) => {
  const items = [
    { name: "Beranda", icon: LayoutDashboard, href: "/dashboard" },
  ];

  if (perms?.kbm?.read) {
    items.push({ name: "Data Siswa", icon: Users, href: "/dashboard/siswa" });
    items.push({ name: "Data Guru", icon: GraduationCap, href: "/dashboard/guru" });
    items.push({ name: "Jadwal", icon: Calendar, href: "/dashboard/jadwal" });
  }

  if (perms?.absensi?.read) items.push({ name: "Absensi", icon: Clock, href: "/dashboard/absensi" });
  if (perms?.jurnal?.read) items.push({ name: "Jurnal Guru", icon: BookOpen, href: "/dashboard/jurnal" });
  if (perms?.nilai?.read) items.push({ name: "Input Nilai", icon: FileEdit, href: "/dashboard/nilai" });

  if (perms?.kbm?.read) {
    items.push({ name: "Kesiswaan", icon: Award, href: "/dashboard/kesiswaan" });
  }

  if (perms?.bk?.read) items.push({ name: "Bimbingan Konseling", icon: HeartHandshake, href: "/dashboard/bk" });
  if (perms?.pelanggaran?.read) items.push({ name: "Pelanggaran Siswa", icon: AlertOctagon, href: "/dashboard/pelanggaran" });
  if (perms?.ekstra?.read) items.push({ name: "Ekstrakurikuler", icon: Trophy, href: "/dashboard/ekstra" });

  items.push({ name: "Pusat Notifikasi", icon: Bell, href: "/dashboard/notifikasi" });
  items.push({ name: "Profil Saya", icon: UserCheck, href: "/dashboard/profil" });

  if (role === "ADMIN") {
    items.push({ name: "Pengaturan", icon: Settings, href: "/dashboard/pengaturan" });
  }

  return items;
};

export function Sidebar({ permissions = {} }: { permissions?: Record<string, Record<string, boolean>> }) {
  const pathname = usePathname();
  const { data: session } = useSession();
  const [isMobileOpen, setIsMobileOpen] = useState(false);
  const [logoUrl, setLogoUrl] = useState("");

  useEffect(() => {
    getPengaturanSekolah().then(res => {
      if (res?.logoUrl) setLogoUrl(res.logoUrl);
    }).catch(err => console.error("Failed to load logo", err));
  }, []);

  const menuItems = getMenuItems(session?.user?.role || "GURU_MAPEL", permissions);

  return (
    <>
      {/* Mobile Menu Button (Material Design 3 Rounded-Full Icon Button) */}
      {!isMobileOpen && (
        <div className="lg:hidden fixed top-2 left-2 z-50 print:hidden">
          <button 
            onClick={() => setIsMobileOpen(true)}
            className="p-2.5 bg-white/90 dark:bg-slate-900/90 backdrop-blur-md border border-slate-200/80 dark:border-slate-800 rounded-full shadow-xs text-slate-700 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500/30 hover:bg-slate-100 dark:hover:bg-slate-800 transition-all active:scale-95"
            aria-label="Buka Menu Samping"
          >
            <Menu size={20} />
          </button>
        </div>
      )}

      {/* Scrim Overlay for mobile (M3 Scrim) */}
      {isMobileOpen && (
        <div 
          className="lg:hidden fixed inset-0 bg-slate-950/60 backdrop-blur-xs z-[60] animate-in fade-in duration-200"
          onClick={() => setIsMobileOpen(false)}
        />
      )}

      {/* Material Design 3 Navigation Drawer */}
      <aside className={`
        fixed inset-y-0 left-0 z-[60] w-72 transition-transform duration-300 ease-in-out
        bg-white dark:bg-slate-900 border-r border-slate-200/80 dark:border-slate-800 shadow-xl lg:shadow-none flex flex-col print:hidden
        ${isMobileOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}
      `}>
        
        {/* Brand / Header */}
        <div className="h-16 lg:h-20 flex items-center justify-between px-5 border-b border-slate-100 dark:border-slate-800/80">
          <div className="flex items-center min-w-0">
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-blue-600 via-blue-700 to-indigo-700 flex items-center justify-center text-white font-bold text-lg shadow-md shadow-blue-500/20 overflow-hidden shrink-0">
              {logoUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img 
                  src={logoUrl} 
                  alt="Logo" 
                  className="w-full h-full object-contain bg-white"
                  onError={() => setLogoUrl("")}
                />
              ) : (
                "SM"
              )}
            </div>
            <div className="ml-3 flex flex-col overflow-hidden min-w-0">
              <span className="font-extrabold text-slate-900 dark:text-white text-base tracking-tight truncate">SIMAS</span>
              <span className="text-[10px] font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider truncate">
                {session?.user?.role?.replace(/_/g, ' ') || "SISTEM SEKOLAH"}
              </span>
            </div>
          </div>
          <button 
            onClick={() => setIsMobileOpen(false)}
            className="lg:hidden p-2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-full focus:outline-none transition-colors active:scale-95"
            aria-label="Tutup Menu"
          >
            <X size={20} />
          </button>
        </div>

        {/* Navigation List with M3 Pill Items */}
        <nav className="flex-1 overflow-y-auto py-4 px-3 space-y-1.5 scrollbar-thin">
          <div className="px-3 pb-1 pt-0.5">
            <p className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider">Navigasi Utama</p>
          </div>
          {menuItems.map((item) => {
            const isActive = pathname === item.href || (item.href !== '/dashboard' && pathname?.startsWith(item.href));
            const Icon = item.icon;
            
            return (
              <Link 
                key={item.name} 
                href={item.href}
                onClick={() => setIsMobileOpen(false)}
                className={`
                  flex items-center px-4 py-3 rounded-full text-sm font-semibold transition-all duration-200 group active:scale-[0.98] select-none
                  ${isActive 
                    ? "bg-blue-100 text-blue-900 dark:bg-blue-600/30 dark:text-blue-200 shadow-xs" 
                    : "text-slate-600 dark:text-slate-400 hover:bg-slate-100/80 dark:hover:bg-slate-800/60 hover:text-slate-900 dark:hover:text-white"
                  }
                `}
              >
                <Icon 
                  size={19} 
                  className={`mr-3.5 transition-colors shrink-0
                    ${isActive ? "text-blue-700 dark:text-blue-300" : "text-slate-400 dark:text-slate-500 group-hover:text-slate-700 dark:group-hover:text-slate-300"}
                  `} 
                />
                <span className="truncate">{item.name}</span>
              </Link>
            );
          })}
        </nav>

        {/* Footer actions: User Pill & Logout */}
        <div className="p-3.5 border-t border-slate-100 dark:border-slate-800/80 space-y-2">
          <Link
            href="/dashboard/profil"
            onClick={() => setIsMobileOpen(false)}
            className="flex items-center px-3.5 py-2.5 rounded-2xl bg-slate-50 dark:bg-slate-800/70 hover:bg-blue-50/60 dark:hover:bg-slate-800 border border-slate-200/70 dark:border-slate-700/60 transition-all group cursor-pointer"
          >
            <div className="w-8 h-8 rounded-full bg-blue-100 dark:bg-blue-950 text-blue-700 dark:text-blue-300 flex items-center justify-center font-bold text-xs shrink-0">
              {session?.user?.name?.charAt(0) || "U"}
            </div>
            <div className="ml-2.5 overflow-hidden min-w-0">
              <p className="text-xs font-bold text-slate-900 dark:text-white group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors truncate">
                {session?.user?.name || "Pengguna"}
              </p>
              <p className="text-[10px] text-slate-500 dark:text-slate-400 truncate">
                {session?.user?.username || "@user"}
              </p>
            </div>
          </Link>
          
          <button
            onClick={() => signOut({ callbackUrl: "/login" })}
            className="flex items-center justify-center w-full px-4 py-2 text-xs font-bold text-rose-600 hover:text-rose-700 bg-rose-50 hover:bg-rose-100 dark:bg-rose-950/40 dark:text-rose-300 dark:hover:bg-rose-900/50 rounded-full transition-colors active:scale-95"
          >
            <LogOut size={15} className="mr-2" />
            Keluar Akun
          </button>
        </div>
      </aside>
    </>
  );
}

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

  if (perms?.kbm?.read) { // Kesiswaan is basically KBM read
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
      {/* Mobile Menu Button (Only visible when sidebar is closed) */}
      {!isMobileOpen && (
        <div className="lg:hidden fixed top-3 left-4 z-50 print:hidden">
          <button 
            onClick={() => setIsMobileOpen(true)}
            className="p-2 bg-white border border-gray-200 rounded-lg shadow-sm text-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-500 hover:bg-gray-50 transition-colors"
          >
            <Menu size={24} />
          </button>
        </div>
      )}

      {/* Overlay for mobile */}
      {isMobileOpen && (
        <div 
          className="lg:hidden fixed inset-0 bg-gray-900/50 backdrop-blur-sm z-40"
          onClick={() => setIsMobileOpen(false)}
        />
      )}

      {/* Sidebar Container */}
      <aside className={`
        fixed top-0 left-0 z-40 h-[100dvh] w-72 transition-transform duration-300 ease-in-out
        bg-white dark:bg-slate-900 border-r border-gray-200 dark:border-slate-800 shadow-xl flex flex-col print:hidden
        ${isMobileOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}
      `}>
        
        {/* Brand */}
        <div className="h-16 lg:h-20 flex items-center justify-between px-6 border-b border-gray-100 dark:border-slate-800">
          <div className="flex items-center">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-500 via-cyan-500 to-sky-500 flex items-center justify-center text-white font-bold text-xl shadow-lg shadow-blue-500/20 overflow-hidden shrink-0">
              {logoUrl ? (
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
            <div className="ml-3 flex flex-col overflow-hidden">
              <span className="font-bold text-gray-900 dark:text-white text-lg tracking-tight truncate">SIMAS</span>
              <span className="text-[10px] font-medium text-gray-500 dark:text-slate-400 uppercase tracking-wider truncate">{session?.user?.role?.replace(/_/g, ' ')}</span>
            </div>
          </div>
          <button 
            onClick={() => setIsMobileOpen(false)}
            className="lg:hidden p-2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 rounded-lg focus:outline-none"
          >
            <X size={22} />
          </button>
        </div>

        {/* Navigation */}
        <div className="flex-1 overflow-y-auto py-6 px-4 space-y-1 scrollbar-hide">
          {menuItems.map((item) => {
            const isActive = pathname === item.href || (item.href !== '/dashboard' && pathname.startsWith(item.href));
            const Icon = item.icon;
            
            return (
              <Link 
                key={item.name} 
                href={item.href}
                onClick={() => setIsMobileOpen(false)}
                className={`
                  flex items-center px-4 py-3.5 rounded-xl text-sm font-medium transition-colors group
                  ${isActive 
                    ? "bg-blue-50 dark:bg-blue-950/60 text-blue-700 dark:text-blue-400 shadow-xs border border-blue-100 dark:border-blue-900/50" 
                    : "text-gray-600 dark:text-slate-400 hover:bg-gray-50 dark:hover:bg-slate-800/60 hover:text-gray-900 dark:hover:text-white border border-transparent"
                  }
                `}
              >
                <Icon 
                  size={20} 
                  className={`mr-3.5 transition-colors 
                    ${isActive ? "text-blue-600 dark:text-blue-400" : "text-gray-400 dark:text-slate-500 group-hover:text-gray-600 dark:group-hover:text-slate-300"}
                  `} 
                />
                {item.name}
              </Link>
            );
          })}
        </div>

        {/* Footer actions */}
        <div className="p-4 border-t border-gray-100 dark:border-slate-800">
          <Link
            href="/dashboard/profil"
            onClick={() => setIsMobileOpen(false)}
            className="flex items-center px-4 py-3 mb-4 rounded-xl bg-gray-50 dark:bg-slate-800 hover:bg-blue-50/60 dark:hover:bg-slate-700 border border-gray-100 dark:border-slate-700 transition-colors group cursor-pointer"
          >
            <div className="w-9 h-9 rounded-full bg-blue-100 group-hover:bg-blue-200 flex items-center justify-center text-blue-700 font-bold transition-colors">
              {session?.user?.name?.charAt(0) || "U"}
            </div>
            <div className="ml-3 overflow-hidden">
              <p className="text-sm font-medium text-gray-900 dark:text-white group-hover:text-blue-700 dark:group-hover:text-blue-400 transition-colors truncate">{session?.user?.name}</p>
              <p className="text-xs text-gray-500 dark:text-slate-400 truncate">{session?.user?.username}</p>
            </div>
          </Link>
          
          <button
            onClick={() => signOut({ callbackUrl: "/login" })}
            className="flex items-center justify-center w-full px-4 py-2.5 text-sm font-medium text-red-600 bg-red-50 hover:bg-red-100 rounded-xl transition-colors duration-200"
          >
            <LogOut size={18} className="mr-2" />
            Keluar
          </button>
        </div>
      </aside>
    </>
  );
}

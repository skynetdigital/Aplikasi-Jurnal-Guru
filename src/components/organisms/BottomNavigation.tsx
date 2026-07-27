"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Home, CalendarCheck, FileText, AlertTriangle, Settings } from "lucide-react";

export const BottomNavigation = ({ role }: { role?: string }) => {
  const pathname = usePathname();

  const navItems = [
    { name: "Home", href: "/dashboard", icon: Home },
    { name: "Absensi", href: "/dashboard/absensi", icon: CalendarCheck },
    { name: "Jurnal", href: "/dashboard/jurnal", icon: FileText },
    { name: "Kesiswaan", href: "/dashboard/kesiswaan", icon: AlertTriangle },
  ];

  if (role === "ADMIN") {
    navItems.push({ name: "Setting", href: "/dashboard/pengaturan", icon: Settings });
  }

  return (
    <nav 
      className="fixed bottom-0 left-0 right-0 z-50 bg-white/90 dark:bg-slate-900/90 backdrop-blur-md border-t border-gray-200 dark:border-slate-800 sm:hidden"
      style={{ paddingBottom: "env(safe-area-inset-bottom, 0px)" }}
    >
      <ul className="flex items-center justify-around h-16 px-2">
        {navItems.map((item) => {
          const isActive = pathname === item.href || (item.href !== "/dashboard" && pathname?.startsWith(item.href));
          const Icon = item.icon;

          return (
            <li key={item.name} className="flex-1">
              <Link 
                href={item.href}
                className="flex flex-col items-center justify-center w-full h-full gap-1 p-1 group focus:outline-none"
                aria-label={item.name}
              >
                <div className={`relative p-1.5 rounded-full transition-all duration-300 ${
                  isActive 
                    ? "bg-blue-100 text-blue-600 dark:bg-blue-500/20 dark:text-blue-400" 
                    : "text-gray-500 group-hover:text-gray-900 dark:text-slate-400 dark:group-hover:text-slate-200"
                }`}>
                  <Icon size={20} strokeWidth={isActive ? 2.5 : 2} />
                  {isActive && (
                    <span className="absolute -top-1 -right-1 flex h-2.5 w-2.5">
                      <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-blue-400 opacity-75"></span>
                      <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-blue-500"></span>
                    </span>
                  )}
                </div>
                <span className={`text-[10px] font-medium transition-colors ${
                  isActive 
                    ? "text-blue-600 dark:text-blue-400" 
                    : "text-gray-500 group-hover:text-gray-900 dark:text-slate-400 dark:group-hover:text-slate-200"
                }`}>
                  {item.name}
                </span>
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
};

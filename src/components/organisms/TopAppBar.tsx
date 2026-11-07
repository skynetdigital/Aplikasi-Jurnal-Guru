"use client";

import React from "react";
import { ArrowLeft, Search, Menu } from "lucide-react";
import { useRouter } from "next/navigation";
import { Avatar } from "../atoms/Avatar";
import { NotificationHeaderBell } from "@/components/layout/NotificationHeaderBell";
import { ThemeToggle } from "@/components/ThemeToggle";

export interface TopAppBarProps {
  title: string;
  showBack?: boolean;
  showMenu?: boolean;
  showSearch?: boolean;
  showAvatar?: boolean;
  userName?: string;
  onMenuClick?: () => void;
  onSearchClick?: () => void;
}

export const TopAppBar: React.FC<TopAppBarProps> = ({
  title,
  showBack = false,
  showMenu = false,
  showSearch = false,
  showAvatar = false,
  userName = "User",
  onMenuClick,
  onSearchClick,
}) => {
  const router = useRouter();

  return (
    <header className="sticky top-0 z-40 w-full bg-white/90 dark:bg-slate-900/90 backdrop-blur-xl border-b border-slate-200/70 dark:border-slate-800 pt-[env(safe-area-inset-top,0px)] transition-colors">
      <div className="flex items-center justify-between h-14 px-3 sm:px-6">
        
        {/* Left Section (Navigation Icon & Headline) */}
        <div className="flex items-center gap-2 pl-11 sm:pl-0 min-w-0">
          {showBack && (
            <button
              onClick={() => router.back()}
              className="p-2 -ml-2 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-full transition-colors active:scale-95"
              aria-label="Kembali"
            >
              <ArrowLeft size={20} />
            </button>
          )}
          
          {showMenu && !showBack && (
            <button
              onClick={onMenuClick}
              className="p-2 -ml-2 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-full transition-colors active:scale-95 sm:hidden"
              aria-label="Buka Menu"
            >
              <Menu size={20} />
            </button>
          )}

          <div className="flex flex-col min-w-0">
            <h1 className="text-sm sm:text-base font-bold text-slate-900 dark:text-white truncate tracking-tight">
              {title}
            </h1>
          </div>
        </div>

        {/* Right Section (Trailing Actions: Search, Notif Bell, Theme Toggle, Avatar) */}
        <div className="flex items-center gap-0.5 sm:gap-2 shrink-0">
          {showSearch && (
            <button
              onClick={onSearchClick}
              className="p-2 text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-full transition-colors active:scale-95"
              aria-label="Cari"
            >
              <Search size={18} />
            </button>
          )}

          {/* Real Notification Bell with badge & dropdown */}
          <NotificationHeaderBell />

          {/* Theme Toggle Button */}
          <ThemeToggle />

          {showAvatar && (
            <div className="ml-1 hidden sm:block">
              <Avatar name={userName} size="sm" />
            </div>
          )}
        </div>

      </div>
    </header>
  );
};

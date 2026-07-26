"use client";

import React from "react";
import { ArrowLeft, Bell, Search, Menu } from "lucide-react";
import { useRouter } from "next/navigation";
import { Avatar } from "../atoms/Avatar";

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
  showAvatar = true,
  userName = "User",
  onMenuClick,
  onSearchClick,
}) => {
  const router = useRouter();

  return (
    <header className="sticky top-0 z-40 w-full bg-white/80 dark:bg-slate-900/80 backdrop-blur-xl border-b border-gray-100 dark:border-slate-800 pt-[env(safe-area-inset-top)]">
      <div className="flex items-center justify-between h-14 px-4 sm:px-6">
        
        {/* Left Section */}
        <div className="flex items-center gap-3 pl-14 sm:pl-0">
          {showBack && (
            <button
              onClick={() => router.back()}
              className="p-2 -ml-2 text-gray-700 dark:text-slate-200 hover:bg-gray-100 dark:hover:bg-slate-800 rounded-full transition-colors active:scale-95"
              aria-label="Kembali"
            >
              <ArrowLeft size={20} />
            </button>
          )}
          
          {showMenu && !showBack && (
            <button
              onClick={onMenuClick}
              className="p-2 -ml-2 text-gray-700 dark:text-slate-200 hover:bg-gray-100 dark:hover:bg-slate-800 rounded-full transition-colors active:scale-95 sm:hidden"
              aria-label="Buka Menu"
            >
              <Menu size={20} />
            </button>
          )}

          <h1 className="text-lg font-bold text-gray-900 dark:text-white line-clamp-1">
            {title}
          </h1>
        </div>

        {/* Right Section */}
        <div className="flex items-center gap-1 sm:gap-2">
          {showSearch && (
            <button
              onClick={onSearchClick}
              className="p-2 text-gray-600 dark:text-slate-400 hover:bg-gray-100 dark:hover:bg-slate-800 rounded-full transition-colors"
              aria-label="Cari"
            >
              <Search size={20} />
            </button>
          )}
          
          <button
            className="relative p-2 text-gray-600 dark:text-slate-400 hover:bg-gray-100 dark:hover:bg-slate-800 rounded-full transition-colors"
            aria-label="Notifikasi"
          >
            <Bell size={20} />
            <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-red-500 rounded-full border-2 border-white dark:border-slate-900" />
          </button>

          {showAvatar && (
            <div className="ml-2 hidden sm:block">
              <Avatar name={userName} size="sm" />
            </div>
          )}
        </div>

      </div>
    </header>
  );
};

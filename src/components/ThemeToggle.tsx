"use client";

import { useTheme } from "./ThemeProvider";
import { Sun, Moon } from "lucide-react";
import { useSyncExternalStore } from "react";

const subscribe = () => () => {};
const getSnapshot = () => true;
const getServerSnapshot = () => false;

export function ThemeToggle() {
  const { theme, toggleTheme } = useTheme();
  const mounted = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);

  if (!mounted) return null;

  return (
    <button
      onClick={toggleTheme}
      className="p-2 sm:px-3 sm:py-2 rounded-full bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700/80 text-slate-700 dark:text-amber-400 transition-all border border-slate-200/80 dark:border-slate-700 flex items-center justify-center gap-1.5 text-xs font-semibold active:scale-95 select-none"
      title={`Beralih ke mode ${theme === "light" ? "Gelap (Dark)" : "Terang (Light)"}`}
      aria-label="Ubah Tema Tampilan"
    >
      {theme === "light" ? (
        <>
          <Moon size={16} className="text-slate-700" />
          <span className="hidden sm:inline">Gelap</span>
        </>
      ) : (
        <>
          <Sun size={16} className="text-amber-400 animate-spin-slow" />
          <span className="hidden sm:inline">Terang</span>
        </>
      )}
    </button>
  );
}

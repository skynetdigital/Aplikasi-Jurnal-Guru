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
      className="p-2 rounded-xl bg-gray-100 dark:bg-slate-800 text-gray-700 dark:text-amber-400 hover:bg-gray-200 dark:hover:bg-slate-700 transition-all shadow-xs border border-gray-200 dark:border-slate-700 flex items-center justify-center gap-1.5 text-xs font-semibold"
      title={`Beralih ke mode ${theme === "light" ? "Gelap (Dark)" : "Terang (Light)"}`}
    >
      {theme === "light" ? (
        <>
          <Moon size={16} className="text-slate-700" />
          <span className="hidden sm:inline">Mode Gelap</span>
        </>
      ) : (
        <>
          <Sun size={16} className="text-amber-400 animate-spin-slow" />
          <span className="hidden sm:inline">Mode Terang</span>
        </>
      )}
    </button>
  );
}

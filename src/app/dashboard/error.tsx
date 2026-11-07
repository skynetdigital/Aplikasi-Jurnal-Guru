"use client";

import { useEffect } from "react";
import { AlertTriangle, Home, RotateCcw } from "lucide-react";
import Link from "next/link";

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    // Log the error to an error reporting service
    console.error(error);
  }, [error]);

  const isAccessDenied = error.message.toLowerCase().includes("akses ditolak") || error.message.toLowerCase().includes("tidak memiliki izin");

  return (
    <div className="flex flex-col items-center justify-center min-h-[70vh] px-4 animate-in fade-in zoom-in-95 duration-500">
      <div className="bg-white dark:bg-slate-900 border border-rose-200/80 dark:border-rose-900/40 p-6 sm:p-10 rounded-[28px] shadow-lg max-w-md w-full text-center relative overflow-hidden">
        {/* Background Decoration */}
        <div className="absolute top-0 left-0 w-full h-32 bg-gradient-to-b from-rose-50 to-transparent dark:from-rose-950/20 opacity-50"></div>
        
        <div className="w-20 h-20 bg-rose-100 dark:bg-rose-900/40 text-rose-600 dark:text-rose-400 rounded-full flex items-center justify-center mx-auto mb-5 relative z-10 shadow-inner">
          <AlertTriangle size={40} strokeWidth={1.75} />
        </div>
        
        <h2 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white mb-2 relative z-10">
          {isAccessDenied ? "Akses Ditolak" : "Terjadi Kesalahan"}
        </h2>
        
        <p className="text-slate-600 dark:text-slate-400 text-sm mb-6 leading-relaxed relative z-10">
          {isAccessDenied 
            ? "Maaf, Anda tidak memiliki hak akses untuk melihat atau mengelola halaman ini. Silakan hubungi Administrator jika ini sebuah kekeliruan." 
            : error.message || "Terdapat kendala saat memuat data. Silakan coba beberapa saat lagi."}
        </p>
        
        <div className="flex flex-col sm:flex-row items-center justify-center gap-3 relative z-10">
          <button
            onClick={() => reset()}
            className="w-full sm:w-auto flex-1 py-3 px-5 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 font-semibold rounded-full transition-all flex items-center justify-center gap-2 active:scale-95 touch-target text-sm"
          >
            <RotateCcw size={16} />
            Coba Lagi
          </button>
          
          <Link
            href="/dashboard"
            className="w-full sm:w-auto flex-1 py-3 px-5 bg-rose-600 hover:bg-rose-700 text-white font-semibold rounded-full transition-all shadow-sm flex items-center justify-center gap-2 active:scale-95 touch-target text-sm"
          >
            <Home size={16} />
            Beranda
          </Link>
        </div>
      </div>
    </div>
  );
}

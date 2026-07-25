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
      <div className="bg-white dark:bg-slate-900 border border-red-100 dark:border-red-900/30 p-8 md:p-12 rounded-3xl shadow-2xl max-w-lg w-full text-center relative overflow-hidden">
        {/* Background Decoration */}
        <div className="absolute top-0 left-0 w-full h-32 bg-gradient-to-b from-red-50 to-transparent dark:from-red-900/10 opacity-50"></div>
        
        <div className="w-24 h-24 bg-red-100 dark:bg-red-900/30 text-red-600 dark:text-red-400 rounded-full flex items-center justify-center mx-auto mb-6 relative z-10 animate-bounce shadow-inner">
          <AlertTriangle size={48} strokeWidth={1.5} />
        </div>
        
        <h2 className="text-2xl md:text-3xl font-bold text-gray-900 dark:text-gray-100 mb-4 relative z-10">
          {isAccessDenied ? "Akses Ditolak!" : "Terjadi Kesalahan"}
        </h2>
        
        <p className="text-gray-600 dark:text-gray-400 mb-8 leading-relaxed relative z-10">
          {isAccessDenied 
            ? "Maaf, Anda tidak memiliki hak akses untuk melihat atau mengelola halaman ini. Silakan hubungi Administrator jika ini adalah sebuah kesalahan." 
            : error.message || "Terdapat masalah sistem saat memuat halaman ini. Silakan coba lagi nanti."}
        </p>
        
        <div className="flex flex-col sm:flex-row items-center justify-center gap-3 relative z-10">
          <button
            onClick={() => reset()}
            className="w-full sm:w-auto px-6 py-3 bg-red-50 hover:bg-red-100 dark:bg-red-900/20 dark:hover:bg-red-900/40 text-red-600 dark:text-red-400 font-semibold rounded-xl transition-all flex items-center justify-center gap-2"
          >
            <RotateCcw size={18} />
            Coba Lagi
          </button>
          
          <Link
            href="/dashboard"
            className="w-full sm:w-auto px-6 py-3 bg-red-600 hover:bg-red-700 text-white font-semibold rounded-xl transition-all shadow-lg shadow-red-200 dark:shadow-red-900/20 flex items-center justify-center gap-2"
          >
            <Home size={18} />
            Kembali ke Beranda
          </Link>
        </div>
      </div>
    </div>
  );
}

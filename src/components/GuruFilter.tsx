"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { Search, RotateCcw } from "lucide-react";
import { useState, useEffect } from "react";

interface GuruFilterProps {
  mapels: { id: string; nama: string; kode: string }[];
}

export function GuruFilter({ mapels }: GuruFilterProps) {
  const router = useRouter();
  const searchParams = useSearchParams();

  const [q, setQ] = useState(searchParams.get("q") || "");
  const [mapel, setMapel] = useState(searchParams.get("mapel") || "");

  const handleFilter = () => {
    const params = new URLSearchParams();
    if (q) params.set("q", q);
    if (mapel) params.set("mapel", mapel);

    router.push(`/dashboard/guru?${params.toString()}`);
  };

  useEffect(() => {
    handleFilter();
  }, [q, mapel]);

  const handleReset = () => {
    setQ("");
    setMapel("");
    router.push("/dashboard/guru");
  };

  return (
    <div className="bg-white dark:bg-slate-900 p-3 sm:p-4 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-xs flex flex-col sm:flex-row gap-2.5 sm:gap-3 items-center">
      {/* Input Cari Nama / NIP */}
      <div className="relative flex-1 w-full">
        <Search className="absolute left-3.5 top-3 text-slate-400" size={18} />
        <input
          type="text"
          aria-label="Cari berdasarkan Nama atau NIP"
          placeholder="Cari berdasarkan Nama atau NIP/NIY..."
          value={q}
          onChange={(e) => setQ(e.target.value)}
          className="w-full pl-10 pr-4 h-11 bg-slate-50 dark:bg-slate-800/70 border border-slate-200/80 dark:border-slate-700/80 rounded-2xl text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all"
        />
      </div>

      {/* Filter Mapel */}
      <select
        aria-label="Filter Mata Pelajaran"
        value={mapel}
        onChange={(e) => setMapel(e.target.value)}
        className="w-full sm:w-56 px-3.5 h-11 bg-slate-50 dark:bg-slate-800/70 border border-slate-200/80 dark:border-slate-700/80 rounded-2xl text-xs sm:text-sm text-slate-700 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all"
      >
        <option value="">Semua Mata Pelajaran</option>
        {mapels.map((m) => (
          <option key={m.id} value={m.id}>
            {m.nama}
          </option>
        ))}
      </select>

      {/* Tombol Reset */}
      {(q || mapel) && (
        <button
          onClick={handleReset}
          aria-label="Reset Filter"
          className="w-full sm:w-auto flex items-center justify-center gap-1.5 px-4 h-11 text-xs font-bold text-rose-600 bg-rose-50 hover:bg-rose-100 dark:bg-rose-950/40 dark:text-rose-300 dark:hover:bg-rose-900/50 rounded-full transition-all active:scale-95"
        >
          <RotateCcw size={14} />
          Reset
        </button>
      )}
    </div>
  );
}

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
    <div className="bg-white p-4 rounded-2xl border border-gray-100 shadow-sm flex flex-col sm:flex-row gap-3 items-center">
      {/* Input Cari Nama / NIP */}
      <div className="relative flex-1 w-full">
        <Search className="absolute left-3.5 top-2.5 text-gray-400" size={18} />
        <input
          type="text"
          placeholder="Cari berdasarkan Nama atau NIP/NIY..."
          value={q}
          onChange={(e) => setQ(e.target.value)}
          className="w-full pl-10 pr-4 py-2 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
        />
      </div>

      {/* Filter Mapel */}
      <select
        value={mapel}
        onChange={(e) => setMapel(e.target.value)}
        className="w-full sm:w-52 px-3 py-2 bg-gray-50 border border-gray-200 rounded-xl text-sm text-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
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
          className="w-full sm:w-auto flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-medium text-rose-600 bg-rose-50 hover:bg-rose-100 rounded-xl transition-colors"
        >
          <RotateCcw size={14} />
          Reset
        </button>
      )}
    </div>
  );
}

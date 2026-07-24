"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { Search, RotateCcw } from "lucide-react";
import { useState, useEffect } from "react";

interface SiswaFilterProps {
  kelases: { id: string; nama: string }[];
  jurusans: { id: string; nama: string; kode: string }[];
}

export function SiswaFilter({ kelases, jurusans }: SiswaFilterProps) {
  const router = useRouter();
  const searchParams = useSearchParams();

  const [q, setQ] = useState(searchParams.get("q") || "");
  const [kelas, setKelas] = useState(searchParams.get("kelas") || "");
  const [jurusan, setJurusan] = useState(searchParams.get("jurusan") || "");

  const handleFilter = () => {
    const params = new URLSearchParams();
    if (q) params.set("q", q);
    if (kelas) params.set("kelas", kelas);
    if (jurusan) params.set("jurusan", jurusan);

    router.push(`/dashboard/siswa?${params.toString()}`);
  };

  useEffect(() => {
    handleFilter();
  }, [q, kelas, jurusan]);

  const handleReset = () => {
    setQ("");
    setKelas("");
    setJurusan("");
    router.push("/dashboard/siswa");
  };

  return (
    <div className="bg-white p-4 rounded-2xl border border-gray-100 shadow-sm flex flex-col sm:flex-row gap-3 items-center">
      {/* Input Cari Nama / NISN */}
      <div className="relative flex-1 w-full">
        <Search className="absolute left-3.5 top-2.5 text-gray-400" size={18} />
        <input
          type="text"
          placeholder="Cari berdasarkan Nama atau NISN..."
          value={q}
          onChange={(e) => setQ(e.target.value)}
          className="w-full pl-10 pr-4 py-2 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
        />
      </div>

      {/* Filter Kelas */}
      <select
        value={kelas}
        onChange={(e) => setKelas(e.target.value)}
        className="w-full sm:w-44 px-3 py-2 bg-gray-50 border border-gray-200 rounded-xl text-sm text-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
      >
        <option value="">Semua Kelas</option>
        {kelases.map((k) => (
          <option key={k.id} value={k.id}>
            {k.nama}
          </option>
        ))}
      </select>

      {/* Filter Jurusan */}
      <select
        value={jurusan}
        onChange={(e) => setJurusan(e.target.value)}
        className="w-full sm:w-44 px-3 py-2 bg-gray-50 border border-gray-200 rounded-xl text-sm text-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
      >
        <option value="">Semua Jurusan</option>
        {jurusans.map((j) => (
          <option key={j.id} value={j.kode}>
            {j.nama} ({j.kode})
          </option>
        ))}
      </select>

      {/* Tombol Reset */}
      {(q || kelas || jurusan) && (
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

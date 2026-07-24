import React from "react";

interface PengaturanSekolah {
  nama: string | null;
  alamat: string | null;
  noTelp: string | null;
  email: string | null;
  website: string | null;
  logoUrl: string | null;
}

interface KopSuratProps {
  pengaturan?: PengaturanSekolah | null;
  showOnScreen?: boolean;
}

export function KopSurat({ pengaturan, showOnScreen = false }: KopSuratProps) {
  return (
    <div className={`${showOnScreen ? "flex" : "hidden print:flex"} items-center gap-4 border-b-2 border-black pb-4 mb-6`}>
      <div className="w-20 h-20 flex-shrink-0 flex items-center justify-center">
        {pengaturan?.logoUrl && (
          <img src={pengaturan.logoUrl} alt="Logo Sekolah" className="w-full h-full object-contain" />
        )}
      </div>
      <div className="flex-1 text-center">
        <h1 className="text-2xl font-bold uppercase">{pengaturan?.nama || "SMA NEGERI 1 INDONESIA"}</h1>
        <p className="text-xs">{pengaturan?.alamat || "Jl. Pendidikan No. 123"}</p>
        <p className="text-xs">
          Telp: {pengaturan?.noTelp || "-"} | Email: {pengaturan?.email || "-"} | Web: {pengaturan?.website || "-"}
        </p>
      </div>
      <div className="w-20 h-20 flex-shrink-0"></div>
    </div>
  );
}

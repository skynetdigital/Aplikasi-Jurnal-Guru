import os
import glob

src_dir = r"d:\Aplikasi Jurnal Guru\src\components"

old_kop = """            {/* Kop Surat Sekolah */}
            <div className="text-center border-b-2 border-black pb-4">
              <h1 className="text-xl font-bold uppercase">{pengaturan?.nama || "SMA NEGERI 1 INDONESIA"}</h1>
              <p className="text-xs">{pengaturan?.alamat || "Jl. Pendidikan No. 123"}</p>
              <p className="text-xs">
                Telp: {pengaturan?.noTelp || "-"} | Email: {pengaturan?.email || "-"} | Web: {pengaturan?.website || "-"}
              </p>
            </div>"""

old_kop_rekap = """      {/* Header Cetak Kop Surat (Tampak hanya saat Cetak/PDF) */}
      <div className="hidden print:block mb-8 border-b-2 border-black pb-4 text-center">
        <h1 className="text-2xl font-bold uppercase">{pengaturan?.nama || "SMA NEGERI 1 INDONESIA"}</h1>
        <p className="text-sm">{pengaturan?.alamat || "Jl. Pendidikan No. 123"}</p>
        <p className="text-sm">
          Telp: {pengaturan?.noTelp || "-"} | Email: {pengaturan?.email || "-"} | Web: {pengaturan?.website || "-"}
        </p>
      </div>"""

new_kop = """            {/* Kop Surat Sekolah */}
            <div className="flex items-center gap-4 border-b-2 border-black pb-4 mb-4">
              <div className="w-20 h-20 flex-shrink-0 hidden sm:flex print:flex items-center justify-center">
                {pengaturan?.logoUrl && (
                  <img src={pengaturan.logoUrl} alt="Logo Sekolah" className="w-full h-full object-contain" />
                )}
              </div>
              <div className="flex-1 text-center">
                <h1 className="text-xl font-bold uppercase">{pengaturan?.nama || "SMA NEGERI 1 INDONESIA"}</h1>
                <p className="text-xs">{pengaturan?.alamat || "Jl. Pendidikan No. 123"}</p>
                <p className="text-xs">
                  Telp: {pengaturan?.noTelp || "-"} | Email: {pengaturan?.email || "-"} | Web: {pengaturan?.website || "-"}
                </p>
              </div>
              <div className="w-20 h-20 flex-shrink-0 hidden sm:block print:block"></div>
            </div>"""

new_kop_rekap = """      {/* Header Cetak Kop Surat (Tampak hanya saat Cetak/PDF) */}
      <div className="hidden print:flex items-center gap-4 mb-8 border-b-2 border-black pb-4">
        <div className="w-24 h-24 flex-shrink-0 flex items-center justify-center">
          {pengaturan?.logoUrl && (
            <img src={pengaturan.logoUrl} alt="Logo Sekolah" className="w-full h-full object-contain" />
          )}
        </div>
        <div className="flex-1 text-center">
          <h1 className="text-2xl font-bold uppercase">{pengaturan?.nama || "SMA NEGERI 1 INDONESIA"}</h1>
          <p className="text-sm">{pengaturan?.alamat || "Jl. Pendidikan No. 123"}</p>
          <p className="text-sm">
            Telp: {pengaturan?.noTelp || "-"} | Email: {pengaturan?.email || "-"} | Web: {pengaturan?.website || "-"}
          </p>
        </div>
        <div className="w-24 h-24 flex-shrink-0"></div>
      </div>"""

# JurnalClient has slightly different Header Cetak Kop Surat
old_kop_jurnal = """      {/* Header Cetak Kop Surat */}
      <div className="hidden print:block mb-8 border-b-2 border-black pb-4 text-center">
        <h1 className="text-2xl font-bold uppercase">{pengaturan?.nama || "SMA NEGERI 1 INDONESIA"}</h1>
        <p className="text-sm">{pengaturan?.alamat || "Jl. Pendidikan No. 123"}</p>
        <p className="text-sm">
          Telp: {pengaturan?.noTelp || "-"} | Email: {pengaturan?.email || "-"} | Web: {pengaturan?.website || "-"}
        </p>
      </div>"""

new_kop_jurnal = """      {/* Header Cetak Kop Surat */}
      <div className="hidden print:flex items-center gap-4 mb-8 border-b-2 border-black pb-4">
        <div className="w-24 h-24 flex-shrink-0 flex items-center justify-center">
          {pengaturan?.logoUrl && (
            <img src={pengaturan.logoUrl} alt="Logo Sekolah" className="w-full h-full object-contain" />
          )}
        </div>
        <div className="flex-1 text-center">
          <h1 className="text-2xl font-bold uppercase">{pengaturan?.nama || "SMA NEGERI 1 INDONESIA"}</h1>
          <p className="text-sm">{pengaturan?.alamat || "Jl. Pendidikan No. 123"}</p>
          <p className="text-sm">
            Telp: {pengaturan?.noTelp || "-"} | Email: {pengaturan?.email || "-"} | Web: {pengaturan?.website || "-"}
          </p>
        </div>
        <div className="w-24 h-24 flex-shrink-0"></div>
      </div>"""

# BkClient has slightly different Header Cetak Kop Surat Laporan Rekap BK
old_kop_bk = """      {/* Header Cetak Kop Surat Laporan Rekap BK (Tampak hanya saat Print PDF Laporan) */}
      <div className="hidden print:block mb-8 border-b-2 border-black pb-4 text-center">
        <h1 className="text-2xl font-bold uppercase">{pengaturan?.nama || "SMA NEGERI 1 INDONESIA"}</h1>
        <p className="text-sm">{pengaturan?.alamat || "Jl. Pendidikan No. 123"}</p>
        <p className="text-sm">
          Telp: {pengaturan?.noTelp || "-"} | Email: {pengaturan?.email || "-"} | Web: {pengaturan?.website || "-"}
        </p>
      </div>"""

new_kop_bk = """      {/* Header Cetak Kop Surat Laporan Rekap BK (Tampak hanya saat Print PDF Laporan) */}
      <div className="hidden print:flex items-center gap-4 mb-8 border-b-2 border-black pb-4">
        <div className="w-24 h-24 flex-shrink-0 flex items-center justify-center">
          {pengaturan?.logoUrl && (
            <img src={pengaturan.logoUrl} alt="Logo Sekolah" className="w-full h-full object-contain" />
          )}
        </div>
        <div className="flex-1 text-center">
          <h1 className="text-2xl font-bold uppercase">{pengaturan?.nama || "SMA NEGERI 1 INDONESIA"}</h1>
          <p className="text-sm">{pengaturan?.alamat || "Jl. Pendidikan No. 123"}</p>
          <p className="text-sm">
            Telp: {pengaturan?.noTelp || "-"} | Email: {pengaturan?.email || "-"} | Web: {pengaturan?.website || "-"}
          </p>
        </div>
        <div className="w-24 h-24 flex-shrink-0"></div>
      </div>"""

# PelanggaranClient has slightly different Header Info Sekolah Kop Surat
old_kop_pelanggaran = """      {/* Printable Header Info Sekolah Kop Surat */}
      <div className="hidden print:block mb-8 border-b-2 border-black pb-4 text-center">
        <h1 className="text-2xl font-bold uppercase">{pengaturan?.nama || "SMA NEGERI 1 INDONESIA"}</h1>
        <p className="text-sm">{pengaturan?.alamat || "Jl. Pendidikan No. 123"}</p>
        <p className="text-sm">
          Telp: {pengaturan?.noTelp || "-"} | Email: {pengaturan?.email || "-"} | Web: {pengaturan?.website || "-"}
        </p>
      </div>"""

new_kop_pelanggaran = """      {/* Printable Header Info Sekolah Kop Surat */}
      <div className="hidden print:flex items-center gap-4 mb-8 border-b-2 border-black pb-4">
        <div className="w-24 h-24 flex-shrink-0 flex items-center justify-center">
          {pengaturan?.logoUrl && (
            <img src={pengaturan.logoUrl} alt="Logo Sekolah" className="w-full h-full object-contain" />
          )}
        </div>
        <div className="flex-1 text-center">
          <h1 className="text-2xl font-bold uppercase">{pengaturan?.nama || "SMA NEGERI 1 INDONESIA"}</h1>
          <p className="text-sm">{pengaturan?.alamat || "Jl. Pendidikan No. 123"}</p>
          <p className="text-sm">
            Telp: {pengaturan?.noTelp || "-"} | Email: {pengaturan?.email || "-"} | Web: {pengaturan?.website || "-"}
          </p>
        </div>
        <div className="w-24 h-24 flex-shrink-0"></div>
      </div>"""

# KesiswaanClient has Executive Report Kop Surat
old_kop_kesiswaan_exec = """      {/* Printable Kop Surat for Executive Report */}
      <div className="hidden print:block mb-8 border-b-2 border-black pb-4 text-center">
        <h1 className="text-2xl font-bold uppercase">{pengaturan?.nama || "SMA NEGERI 1 INDONESIA"}</h1>
        <p className="text-sm">{pengaturan?.alamat || "Jl. Pendidikan No. 123"}</p>
        <p className="text-sm">
          Telp: {pengaturan?.noTelp || "-"} | Email: {pengaturan?.email || "-"} | Web: {pengaturan?.website || "-"}
        </p>
      </div>"""

new_kop_kesiswaan_exec = """      {/* Printable Kop Surat for Executive Report */}
      <div className="hidden print:flex items-center gap-4 mb-8 border-b-2 border-black pb-4">
        <div className="w-24 h-24 flex-shrink-0 flex items-center justify-center">
          {pengaturan?.logoUrl && (
            <img src={pengaturan.logoUrl} alt="Logo Sekolah" className="w-full h-full object-contain" />
          )}
        </div>
        <div className="flex-1 text-center">
          <h1 className="text-2xl font-bold uppercase">{pengaturan?.nama || "SMA NEGERI 1 INDONESIA"}</h1>
          <p className="text-sm">{pengaturan?.alamat || "Jl. Pendidikan No. 123"}</p>
          <p className="text-sm">
            Telp: {pengaturan?.noTelp || "-"} | Email: {pengaturan?.email || "-"} | Web: {pengaturan?.website || "-"}
          </p>
        </div>
        <div className="w-24 h-24 flex-shrink-0"></div>
      </div>"""

files = glob.glob(src_dir + "/**/*.tsx", recursive=True)

for filepath in files:
    with open(filepath, "r", encoding="utf-8") as f:
        content = f.read()
    
    original = content
    content = content.replace(old_kop, new_kop)
    content = content.replace(old_kop_rekap, new_kop_rekap)
    content = content.replace(old_kop_jurnal, new_kop_jurnal)
    content = content.replace(old_kop_bk, new_kop_bk)
    content = content.replace(old_kop_pelanggaran, new_kop_pelanggaran)
    content = content.replace(old_kop_kesiswaan_exec, new_kop_kesiswaan_exec)
    
    if content != original:
        with open(filepath, "w", encoding="utf-8") as f:
            f.write(content)
        print(f"Updated Kop Surat in: {filepath}")

print("Kop Surat Update Complete.")

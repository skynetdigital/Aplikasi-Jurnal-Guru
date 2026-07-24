export function getExcelSchoolHeader(pengaturan: any, judulLaporan: string) {
  return [
    [(pengaturan?.nama || "SMA NEGERI 1 INDONESIA").toUpperCase()],
    [pengaturan?.alamat || "Jl. Pendidikan No. 123"],
    [`Telp: ${pengaturan?.noTelp || "-"} | Email: ${pengaturan?.email || "-"} | Web: ${pengaturan?.website || "-"}`],
    [""],
    [judulLaporan.toUpperCase()],
    [`Tanggal Export: ${new Date().toLocaleDateString("id-ID")}`],
    [""],
  ];
}

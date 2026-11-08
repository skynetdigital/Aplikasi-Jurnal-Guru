"use server";

import { requireRole } from "@/lib/auth-guard";

import { prisma } from "@/lib/prisma";
import { revalidatePath } from "next/cache";

export async function saveNilaiBulk(data: {
  mapelId: string;
  tipe: "HARIAN" | "UTS" | "UAS" | "CUSTOM";
  namaPenilaian?: string;
  detail: { siswaId: string; score: number }[];
}) {
  try {
    await requireRole("nilai", "write");
    const ta = await prisma.tahunAjaran.findFirst({ where: { isActive: true } });
    if (!ta) return { error: "Tidak ada Tahun Ajaran aktif!" };

    // Validasi range score 0 - 100
    for (const d of data.detail) {
      if (typeof d.score !== "number" || isNaN(d.score) || d.score < 0 || d.score > 100) {
        return { error: "Nilai tidak valid! Skor harus berupa angka antara 0 sampai 100." };
      }
    }

    // Atomic transaction: simpan semua nilai bersamaan
    await prisma.$transaction(
      data.detail.map((d) =>
        prisma.nilai.create({
          data: {
            siswaId: d.siswaId,
            mapelId: data.mapelId,
            tipe: data.tipe,
            namaPenilaian: data.namaPenilaian || data.tipe,
            score: d.score,
            tahunAjaranId: ta.id,
          },
        })
      )
    );

    revalidatePath("/dashboard/nilai");
    return { success: true };
  } catch (error: any) {
    if (error.message?.includes("Akses ditolak") || error.message?.includes("Sesi")) {
      return { error: error.message };
    }
    return { error: "Terjadi kesalahan pada server. Silakan coba lagi." };
  }
}

export async function importNilai(data: any[]) {
  try {
    await requireRole("nilai", "write");
    let successCount = 0;
    const errors: string[] = [];

    let ta = await prisma.tahunAjaran.findFirst({ where: { isActive: true } });
    if (!ta) {
      ta = await prisma.tahunAjaran.create({
        data: { nama: "2026/2027", semester: 1, isActive: true },
      });
    }

    for (const item of data) {
      if ((item.nisn || item.nama_siswa || item.siswa) && item.nilai !== undefined) {
        const nisnQuery = String(item.nisn || "").trim();
        const namaQuery = String(item.nama_siswa || item.siswa || "").trim();
        const mapelQuery = String(item.mapel || item.kode_mapel || "").trim();
        const scoreNum = parseFloat(String(item.nilai || item.skor || 0));

        // Validasi batasan skor 0 - 100
        if (isNaN(scoreNum) || scoreNum < 0 || scoreNum > 100) {
          errors.push(`Row '${namaQuery || nisnQuery}': Skor '${item.nilai}' tidak valid! Harus berupa angka 0 - 100.`);
          continue;
        }

        // Resolusi Siswa
        const siswaObj = await prisma.siswa.findFirst({
          where: {
            OR: [
              { nisn: { equals: nisnQuery, mode: "insensitive" } },
              { nama: { equals: namaQuery, mode: "insensitive" } },
            ],
          },
        });

        if (!siswaObj) {
          errors.push(`Row '${namaQuery || nisnQuery}': Siswa tidak ditemukan!`);
          continue;
        }

        // Resolusi Mapel (Wajib spesifik, dilarang fallback sembarangan yang memicu korupsi data)
        let mapelId = "";
        if (mapelQuery) {
          const mapelObj = await prisma.mapel.findFirst({
            where: {
              OR: [
                { kode: { equals: mapelQuery, mode: "insensitive" } },
                { nama: { equals: mapelQuery, mode: "insensitive" } },
              ],
            },
          });
          if (mapelObj) mapelId = mapelObj.id;
        }

        if (!mapelId) {
          errors.push(`Row '${namaQuery}': Mata pelajaran '${mapelQuery || "Kosong"}' tidak ditemukan dalam database!`);
          continue;
        }

        const tipeInput = String(item.kategori || item.tipe || "HARIAN").toUpperCase() as any;
        const validTipe = ["HARIAN", "UTS", "UAS", "CUSTOM"].includes(tipeInput) ? tipeInput : "HARIAN";
        const namaPenilaian = String(item.nama_penilaian || item.penilaian || validTipe).trim();

        await prisma.nilai.create({
          data: {
            siswaId: siswaObj.id,
            mapelId,
            tipe: validTipe,
            namaPenilaian,
            score: scoreNum,
            tahunAjaranId: ta.id,
          },
        });
        successCount++;
      }
    }

    revalidatePath("/dashboard/nilai");
    return { success: true, count: successCount, errors };
  } catch (error: any) {
    if (error.message?.includes("Akses ditolak") || error.message?.includes("Sesi")) {
      return { error: error.message };
    }
    return { error: "Terjadi kesalahan pada server. Silakan coba lagi." };
  }
}

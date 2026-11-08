"use server";

import { requireRole } from "@/lib/auth-guard";

import { prisma } from "@/lib/prisma";
import { revalidatePath } from "next/cache";

export async function createJadwal(formData: FormData) {
  try {
    await requireRole("kbm", "manage");
    const hari = formData.get("hari") as string;
    const jamMulai = formData.get("jamMulai") as string;
    const jamSelesai = formData.get("jamSelesai") as string;
    const guruId = formData.get("guruId") as string;
    const mapelId = formData.get("mapelId") as string;
    const kelasId = formData.get("kelasId") as string;

    let ta = await prisma.tahunAjaran.findFirst({ where: { isActive: true } });
    if (!ta) {
      ta = await prisma.tahunAjaran.create({ data: { nama: "2026/2027", semester: 1, isActive: true } });
    }

    // 1. Cek Bentrok Guru: Apakah Guru sudah mengajar di kelas lain pada hari & jam yang bersamaan?
    const guruConflict = await prisma.jadwal.findFirst({
      where: {
        tahunAjaranId: ta.id,
        hari,
        guruId,
        AND: [
          { jamMulai: { lt: jamSelesai } },
          { jamSelesai: { gt: jamMulai } },
        ],
      },
      include: { kelas: true, mapel: true, guru: true },
    });

    if (guruConflict) {
      return {
        error: `⛔ BENTROK JADWAL GURU! Guru ${guruConflict.guru.nama} sudah dijadwalkan mengajar di Kelas ${guruConflict.kelas.nama} (${guruConflict.mapel.nama}) pada hari ${hari} jam ${guruConflict.jamMulai} - ${guruConflict.jamSelesai}!`,
      };
    }

    // 2. Cek Bentrok Kelas: Apakah Kelas tersebut sudah diisi oleh Guru lain pada hari & jam yang sama?
    const kelasConflict = await prisma.jadwal.findFirst({
      where: {
        tahunAjaranId: ta.id,
        hari,
        kelasId,
        AND: [
          { jamMulai: { lt: jamSelesai } },
          { jamSelesai: { gt: jamMulai } },
        ],
      },
      include: { guru: true, mapel: true, kelas: true },
    });

    if (kelasConflict) {
      return {
        error: `⛔ BENTROK JADWAL KELAS! Kelas ${kelasConflict.kelas.nama} sudah diampu oleh Guru ${kelasConflict.guru.nama} (${kelasConflict.mapel.nama}) pada hari ${hari} jam ${kelasConflict.jamMulai} - ${kelasConflict.jamSelesai}!`,
      };
    }

    await prisma.jadwal.create({
      data: {
        hari,
        jamMulai,
        jamSelesai,
        guruId,
        mapelId,
        kelasId,
        tahunAjaranId: ta.id,
      },
    });

    revalidatePath("/dashboard/jadwal");
    return { success: true };
  } catch (error: any) {
    if (error.message?.includes("Akses ditolak") || error.message?.includes("Sesi")) {
      return { error: error.message };
    }
    return { error: "Terjadi kesalahan pada server. Silakan coba lagi." };
  }
}

export async function updateJadwal(id: string, formData: FormData) {
  try {
    await requireRole("kbm", "manage");
    const hari = formData.get("hari") as string;
    const jamMulai = formData.get("jamMulai") as string;
    const jamSelesai = formData.get("jamSelesai") as string;
    const guruId = formData.get("guruId") as string;
    const mapelId = formData.get("mapelId") as string;
    const kelasId = formData.get("kelasId") as string;

    let ta = await prisma.tahunAjaran.findFirst({ where: { isActive: true } });
    if (!ta) {
      ta = await prisma.tahunAjaran.create({ data: { nama: "2026/2027", semester: 1, isActive: true } });
    }

    // 1. Cek Bentrok Guru
    const guruConflict = await prisma.jadwal.findFirst({
      where: {
        tahunAjaranId: ta.id,
        hari,
        guruId,
        NOT: { id },
        AND: [
          { jamMulai: { lt: jamSelesai } },
          { jamSelesai: { gt: jamMulai } },
        ],
      },
      include: { kelas: true, mapel: true, guru: true },
    });

    if (guruConflict) {
      return {
        error: `⛔ BENTROK JADWAL GURU! Guru ${guruConflict.guru.nama} sudah mengajar di Kelas ${guruConflict.kelas.nama} (${guruConflict.mapel.nama}) pada hari ${hari} jam ${guruConflict.jamMulai} - ${guruConflict.jamSelesai}!`,
      };
    }

    // 2. Cek Bentrok Kelas
    const kelasConflict = await prisma.jadwal.findFirst({
      where: {
        tahunAjaranId: ta.id,
        hari,
        kelasId,
        NOT: { id },
        AND: [
          { jamMulai: { lt: jamSelesai } },
          { jamSelesai: { gt: jamMulai } },
        ],
      },
      include: { guru: true, mapel: true, kelas: true },
    });

    if (kelasConflict) {
      return {
        error: `⛔ BENTROK JADWAL KELAS! Kelas ${kelasConflict.kelas.nama} sudah diampu oleh Guru ${kelasConflict.guru.nama} (${kelasConflict.mapel.nama}) pada hari ${hari} jam ${kelasConflict.jamMulai} - ${kelasConflict.jamSelesai}!`,
      };
    }

    await prisma.jadwal.update({
      where: { id },
      data: {
        hari,
        jamMulai,
        jamSelesai,
        guruId,
        mapelId,
        kelasId,
      },
    });

    revalidatePath("/dashboard/jadwal");
    return { success: true };
  } catch (error: any) {
    if (error.message?.includes("Akses ditolak") || error.message?.includes("Sesi")) {
      return { error: error.message };
    }
    return { error: "Terjadi kesalahan pada server. Silakan coba lagi." };
  }
}

export async function deleteJadwal(id: string) {
  try {
    await requireRole("kbm", "manage");
    await prisma.jadwal.delete({ where: { id } });
    revalidatePath("/dashboard/jadwal");
    return { success: true };
  } catch (error: any) {
    if (error.message?.includes("Akses ditolak") || error.message?.includes("Sesi")) {
      return { error: error.message };
    }
    return { error: "Terjadi kesalahan pada server. Silakan coba lagi." };
  }
}

export async function importJadwals(data: any[]) {
  try {
    await requireRole("kbm", "import");
    let successCount = 0;
    const errors: string[] = [];

    let ta = await prisma.tahunAjaran.findFirst({ where: { isActive: true } });
    if (!ta) {
      ta = await prisma.tahunAjaran.create({ data: { nama: "2026/2027", semester: 1, isActive: true } });
    }

    for (const item of data) {
      if (item.hari && item.kelas && (item.guru || item.guru_nip) && item.mapel) {
        const hari = String(item.hari).trim();
        const kelasNama = String(item.kelas).trim();
        const mapelQuery = String(item.mapel).trim();
        const guruQuery = String(item.guru || item.guru_nip).trim();

        // Resolusi Kelas
        const kelasObj = await prisma.kelas.findFirst({
          where: { nama: { equals: kelasNama, mode: "insensitive" } },
        });
        if (!kelasObj) {
          errors.push(`Row '${kelasNama}': Kelas tidak ditemukan!`);
          continue;
        }

        // Resolusi Mapel
        const mapelObj = await prisma.mapel.findFirst({
          where: {
            OR: [
              { kode: { equals: mapelQuery, mode: "insensitive" } },
              { nama: { equals: mapelQuery, mode: "insensitive" } },
            ],
          },
        });
        if (!mapelObj) {
          errors.push(`Row '${kelasNama} - ${mapelQuery}': Mapel tidak ditemukan!`);
          continue;
        }

        // Resolusi Guru
        const guruObj = await prisma.guru.findFirst({
          where: {
            OR: [
              { nip: { equals: guruQuery, mode: "insensitive" } },
              { nama: { contains: guruQuery, mode: "insensitive" } },
            ],
          },
        });
        if (!guruObj) {
          errors.push(`Row '${kelasNama} - ${guruQuery}': Guru tidak ditemukan!`);
          continue;
        }

        // Resolusi Jam Mulai & Jam Selesai
        let jamMulai = item.jam_mulai ? String(item.jam_mulai).trim() : "";
        let jamSelesai = item.jam_selesai ? String(item.jam_selesai).trim() : "";

        if (!jamMulai || !jamSelesai) {
          const jamKeNum = parseInt(String(item.jam_ke));
          if (!isNaN(jamKeNum)) {
            const masterJam = await prisma.jamPelajaran.findFirst({
              where: {
                jamKe: jamKeNum,
                OR: [{ hari: hari }, { hari: "Semua Hari" }],
              },
            });
            if (masterJam) {
              jamMulai = masterJam.jamMulai;
              jamSelesai = masterJam.jamSelesai;
            }
          }
        }

        if (!jamMulai || !jamSelesai) {
          errors.push(`Row '${kelasNama} - Jam Ke-${item.jam_ke}': Format jam mulai / selesai tidak valid!`);
          continue;
        }

        // Cek Bentrok Guru
        const guruConflict = await prisma.jadwal.findFirst({
          where: {
            tahunAjaranId: ta.id,
            hari,
            guruId: guruObj.id,
            AND: [
              { jamMulai: { lt: jamSelesai } },
              { jamSelesai: { gt: jamMulai } },
            ],
          },
        });
        if (guruConflict) {
          errors.push(`Row '${kelasNama} (${hari} ${jamMulai}-${jamSelesai})': Bentrok! Guru ${guruObj.nama} sudah ada jadwal.`);
          continue;
        }

        // Cek Bentrok Kelas
        const kelasConflict = await prisma.jadwal.findFirst({
          where: {
            tahunAjaranId: ta.id,
            hari,
            kelasId: kelasObj.id,
            AND: [
              { jamMulai: { lt: jamSelesai } },
              { jamSelesai: { gt: jamMulai } },
            ],
          },
        });
        if (kelasConflict) {
          errors.push(`Row '${kelasNama} (${hari} ${jamMulai}-${jamSelesai})': Bentrok! Kelas sudah ada jadwal lain.`);
          continue;
        }

        // Buat Jadwal
        await prisma.jadwal.create({
          data: {
            hari,
            jamMulai,
            jamSelesai,
            guruId: guruObj.id,
            mapelId: mapelObj.id,
            kelasId: kelasObj.id,
            tahunAjaranId: ta.id,
          },
        });
        successCount++;
      }
    }

    revalidatePath("/dashboard/jadwal");
    return { success: true, count: successCount, errors };
  } catch (error: any) {
    if (error.message?.includes("Akses ditolak") || error.message?.includes("Sesi")) {
      return { error: error.message };
    }
    return { error: "Terjadi kesalahan pada server. Silakan coba lagi." };
  }
}

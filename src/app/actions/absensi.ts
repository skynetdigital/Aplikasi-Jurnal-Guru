"use server";

import { requireAuth, requireRole } from "@/lib/auth-guard";

import { prisma } from "@/lib/prisma";
import { revalidatePath } from "next/cache";

export async function saveAbsensi(data: {
  kelasId: string;
  jamMulai: string;
  jamSelesai: string;
  tanggal: string;
  detail: { siswaId: string; status: "HADIR" | "SAKIT" | "IZIN" | "ALPA"; keterangan?: string }[];
}) {
  try {
    await requireRole("absensi", "write");
    let ta = await prisma.tahunAjaran.findFirst({ where: { isActive: true } });
    if (!ta) {
      ta = await prisma.tahunAjaran.create({
        data: { nama: "2026/2027", semester: 1, isActive: true },
      });
    }

    const tgl = new Date(data.tanggal);
    const startOfDay = new Date(tgl);
    startOfDay.setHours(0, 0, 0, 0);
    const endOfDay = new Date(tgl);
    endOfDay.setHours(23, 59, 59, 999);

    // Gunakan transaction untuk mencegah Race Condition (dua request masuk bersamaan)
    const absensi = await prisma.$transaction(async (tx) => {
      // Cek apakah slot Jam Pelajaran di Kelas ini pada tanggal tersebut sudah pernah di-absensi
      const existingAbsensi = await tx.absensi.findFirst({
        where: {
          kelasId: data.kelasId,
          tanggal: {
            gte: startOfDay,
            lte: endOfDay,
          },
          AND: [
            { jamMulai: { lt: data.jamSelesai } },
            { jamSelesai: { gt: data.jamMulai } },
          ],
        },
        include: {
          kelas: true,
        },
      });

      if (existingAbsensi) {
        throw new Error(`BENTROK: ⛔ BENTROK JAM ABSENSI! Jam Pelajaran (${data.jamMulai} - ${data.jamSelesai}) untuk Kelas ${existingAbsensi.kelas.nama} sudah diisi hari ini! Jam yang sudah terisi tidak dapat dipilih oleh guru lain pada hari yang sama.`);
      }

      // Buat Absensi Utama
      return await tx.absensi.create({
        data: {
          kelasId: data.kelasId,
          jamMulai: data.jamMulai,
          jamSelesai: data.jamSelesai,
          tanggal: tgl,
          tahunAjaranId: ta.id,
          detail: {
            createMany: {
              data: data.detail.map((d) => ({
                siswaId: d.siswaId,
                status: d.status,
                keterangan: d.keterangan || null,
              })),
            },
          },
        },
      });
    });

    revalidatePath("/dashboard/absensi");
    revalidatePath("/dashboard");
    return { success: true, absensiId: absensi.id };
  } catch (error: any) {
    if (error.message?.includes("Akses ditolak") || error.message?.includes("Sesi")) {
      return { error: error.message };
    }
    if (error.message?.startsWith("BENTROK:")) {
      return { error: error.message.replace("BENTROK: ", "") };
    }
    return { error: "Terjadi kesalahan pada server. Silakan coba lagi." };
  }
}

export async function updateAbsensi(
  absensiId: string,
  detail: { siswaId: string; status: "HADIR" | "SAKIT" | "IZIN" | "ALPA"; keterangan?: string }[]
) {
  try {
    await requireRole("absensi", "write");
    // Atomic transaction: jika createMany gagal, deleteMany juga di-rollback
    await prisma.$transaction(async (tx) => {
      await tx.absensiSiswa.deleteMany({
        where: { absensiId },
      });

      await tx.absensiSiswa.createMany({
        data: detail.map((d) => ({
          absensiId,
          siswaId: d.siswaId,
          status: d.status,
          keterangan: d.keterangan || null,
        })),
      });
    });

    revalidatePath("/dashboard/absensi");
    revalidatePath("/dashboard/absensi/rekap");
    revalidatePath("/dashboard");
    return { success: true };
  } catch (error: any) {
    if (error.message?.includes("Akses ditolak") || error.message?.includes("Sesi")) {
      return { error: error.message };
    }
    return { error: "Terjadi kesalahan pada server. Silakan coba lagi." };
  }
}

export async function getAbsensisByDate(tanggalStr: string) {
  try {
    await requireAuth(); // Read-only: semua guru boleh cek data absensi hari ini
    const tgl = new Date(tanggalStr);
    const startOfDay = new Date(tgl);
    startOfDay.setHours(0, 0, 0, 0);
    const endOfDay = new Date(tgl);
    endOfDay.setHours(23, 59, 59, 999);

    const absensis = await prisma.absensi.findMany({
      where: {
        tanggal: {
          gte: startOfDay,
          lte: endOfDay,
        },
      },
      include: {
        detail: true,
      },
    });

    return { success: true, absensis };
  } catch (error: any) {
    return { error: error.message, absensis: [] };
  }
}

export async function updateSingleAbsensiSiswa(
  absensiSiswaId: string,
  status: "HADIR" | "SAKIT" | "IZIN" | "ALPA",
  keterangan?: string
) {
  try {
    await requireRole("absensi", "write");
    await prisma.absensiSiswa.update({
      where: { id: absensiSiswaId },
      data: {
        status,
        keterangan: keterangan || null,
      },
    });

    revalidatePath("/dashboard/absensi");
    revalidatePath("/dashboard/absensi/rekap");
    revalidatePath("/dashboard");
    return { success: true };
  } catch (error: any) {
    if (error.message?.includes("Akses ditolak") || error.message?.includes("Sesi")) {
      return { error: error.message };
    }
    return { error: "Terjadi kesalahan pada server. Silakan coba lagi." };
  }
}

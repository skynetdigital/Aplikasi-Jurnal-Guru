"use server";

import { requireRole } from "@/lib/auth-guard";

import { prisma } from "@/lib/prisma";
import { revalidatePath } from "next/cache";

export async function createGuruPiket(data: {
  hari: string;
  guruId: string;
  jamMulai?: number;
  jamSelesai?: number;
  peranPiket?: string;
  lokasiPiket?: string;
  keterangan?: string;
}) {
  try {
    await requireRole("piket", "manage");
    await prisma.guruPiket.create({
      data: {
        hari: data.hari,
        guruId: data.guruId,
        jamMulai: Number(data.jamMulai) || 1,
        jamSelesai: Number(data.jamSelesai) || 10,
        peranPiket: data.peranPiket || "Piket Guru",
        lokasiPiket: data.lokasiPiket || null,
        keterangan: data.keterangan || null,
      },
    });

    revalidatePath("/dashboard/kesiswaan");
    return { success: true };
  } catch (error: any) {
    if (error.message?.includes("Akses ditolak") || error.message?.includes("Sesi")) {
      return { error: error.message };
    }
    return { error: "Terjadi kesalahan pada server. Silakan coba lagi." };
  }
}

export async function updateGuruPiket(
  id: string,
  data: {
    hari: string;
    guruId: string;
    jamMulai?: number;
    jamSelesai?: number;
    peranPiket?: string;
    lokasiPiket?: string;
    keterangan?: string;
  }
) {
  try {
    await requireRole("piket", "manage");
    await prisma.guruPiket.update({
      where: { id },
      data: {
        hari: data.hari,
        guruId: data.guruId,
        jamMulai: Number(data.jamMulai) || 1,
        jamSelesai: Number(data.jamSelesai) || 10,
        peranPiket: data.peranPiket || "Piket Guru",
        lokasiPiket: data.lokasiPiket || null,
        keterangan: data.keterangan || null,
      },
    });

    revalidatePath("/dashboard/kesiswaan");
    return { success: true };
  } catch (error: any) {
    if (error.message?.includes("Akses ditolak") || error.message?.includes("Sesi")) {
      return { error: error.message };
    }
    return { error: "Terjadi kesalahan pada server. Silakan coba lagi." };
  }
}

export async function deleteGuruPiket(id: string) {
  try {
    await requireRole("piket", "manage");
    await prisma.guruPiket.delete({ where: { id } });
    revalidatePath("/dashboard/kesiswaan");
    return { success: true };
  } catch (error: any) {
    if (error.message?.includes("Akses ditolak") || error.message?.includes("Sesi")) {
      return { error: error.message };
    }
    return { error: "Terjadi kesalahan pada server. Silakan coba lagi." };
  }
}

export async function importGuruPiketFromExcel(
  rows: Array<{
    Hari?: string;
    NIP_Guru?: string;
    Nama_Guru?: string;
    Jam_Mulai?: number | string;
    Jam_Selesai?: number | string;
    Peran_Piket?: string;
    Lokasi_Piket?: string;
    Keterangan?: string;
  }>
) {
  try {
    await requireRole("piket", "manage");
    const gurus = await prisma.guru.findMany();
    const guruMapByNip = new Map(gurus.map((g) => [g.nip.trim(), g.id]));
    const guruMapByName = new Map(gurus.map((g) => [g.nama.toLowerCase().trim(), g.id]));

    let successCount = 0;
    let failCount = 0;

    for (const r of rows) {
      const hari = r.Hari?.trim() || "Senin";
      const nip = r.NIP_Guru ? String(r.NIP_Guru).trim() : "";
      const nama = r.Nama_Guru ? String(r.Nama_Guru).toLowerCase().trim() : "";

      let guruId = guruMapByNip.get(nip);
      if (!guruId && nama) {
        guruId = guruMapByName.get(nama);
      }

      if (!guruId) {
        failCount++;
        continue;
      }

      await prisma.guruPiket.create({
        data: {
          hari,
          guruId,
          jamMulai: Number(r.Jam_Mulai) || 1,
          jamSelesai: Number(r.Jam_Selesai) || 10,
          peranPiket: r.Peran_Piket?.trim() || "Piket Guru",
          lokasiPiket: r.Lokasi_Piket?.trim() || null,
          keterangan: r.Keterangan?.trim() || null,
        },
      });
      successCount++;
    }

    revalidatePath("/dashboard/kesiswaan");
    return { success: true, successCount, failCount };
  } catch (error: any) {
    if (error.message?.includes("Akses ditolak") || error.message?.includes("Sesi")) {
      return { error: error.message };
    }
    return { error: "Terjadi kesalahan pada server. Silakan coba lagi." };
  }
}

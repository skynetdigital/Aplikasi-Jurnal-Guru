"use server";

import { requireRole } from "@/lib/auth-guard";

import { prisma } from "@/lib/prisma";
import { revalidatePath } from "next/cache";

export async function createDispensasiKesiswaan(data: {
  noSurat: string;
  namaKegiatan: string;
  penyelenggara?: string;
  tanggalMulai: string;
  tanggalSelesai: string;
  keterangan?: string;
  kalimatPembuka?: string;
  kalimatPenutup?: string;
  guruPiketId?: string;
  penyetujuId?: string;
  penyetujuJabatan?: string;
  wakaKesiswaan?: string;
  siswaIds: string[];
}) {
  try {
    await requireRole("piket", "dispensasi");
    await prisma.dispensasiKesiswaan.create({
      data: {
        noSurat: data.noSurat,
        namaKegiatan: data.namaKegiatan,
        penyelenggara: data.penyelenggara || null,
        tanggalMulai: new Date(data.tanggalMulai),
        tanggalSelesai: new Date(data.tanggalSelesai),
        keterangan: data.keterangan || null,
        kalimatPembuka: data.kalimatPembuka || null,
        kalimatPenutup: data.kalimatPenutup || null,
        guruPiketId: data.guruPiketId || null,
        penyetujuId: data.penyetujuId || null,
        penyetujuJabatan: data.penyetujuJabatan || "Wakil Kepala Sekolah Bidang Kesiswaan",
        wakaKesiswaan: data.wakaKesiswaan || null,
        siswaIds: data.siswaIds,
      },
    });

    revalidatePath("/dashboard/kesiswaan");
    revalidatePath("/dashboard/jadwal");
    return { success: true };
  } catch (error: any) {
    if (error.message?.includes("Akses ditolak") || error.message?.includes("Sesi")) {
      return { error: error.message };
    }
    return { error: "Terjadi kesalahan pada server. Silakan coba lagi." };
  }
}

export async function deleteDispensasiKesiswaan(id: string) {
  try {
    await requireRole("piket", "dispensasi");
    await prisma.dispensasiKesiswaan.delete({ where: { id } });
    revalidatePath("/dashboard/kesiswaan");
    revalidatePath("/dashboard/jadwal");
    return { success: true };
  } catch (error: any) {
    if (error.message?.includes("Akses ditolak") || error.message?.includes("Sesi")) {
      return { error: error.message };
    }
    return { error: "Terjadi kesalahan pada server. Silakan coba lagi." };
  }
}

export async function updateDispensasiKesiswaan(
  id: string,
  data: {
    noSurat: string;
    namaKegiatan: string;
    penyelenggara?: string;
    tanggalMulai: string;
    tanggalSelesai: string;
    keterangan?: string;
    kalimatPembuka?: string;
    kalimatPenutup?: string;
    guruPiketId?: string;
    penyetujuId?: string;
    penyetujuJabatan?: string;
    wakaKesiswaan?: string;
    siswaIds: string[];
  }
) {
  try {
    await requireRole("piket", "dispensasi");
    await prisma.dispensasiKesiswaan.update({
      where: { id },
      data: {
        noSurat: data.noSurat,
        namaKegiatan: data.namaKegiatan,
        penyelenggara: data.penyelenggara || null,
        tanggalMulai: new Date(data.tanggalMulai),
        tanggalSelesai: new Date(data.tanggalSelesai),
        keterangan: data.keterangan || null,
        kalimatPembuka: data.kalimatPembuka || null,
        kalimatPenutup: data.kalimatPenutup || null,
        guruPiketId: data.guruPiketId || null,
        penyetujuId: data.penyetujuId || null,
        penyetujuJabatan: data.penyetujuJabatan || "Wakil Kepala Sekolah Bidang Kesiswaan",
        wakaKesiswaan: data.wakaKesiswaan || null,
        siswaIds: data.siswaIds,
      },
    });

    revalidatePath("/dashboard/kesiswaan");
    revalidatePath("/dashboard/jadwal");
    return { success: true };
  } catch (error: any) {
    if (error.message?.includes("Akses ditolak") || error.message?.includes("Sesi")) {
      return { error: error.message };
    }
    return { error: "Terjadi kesalahan pada server. Silakan coba lagi." };
  }
}

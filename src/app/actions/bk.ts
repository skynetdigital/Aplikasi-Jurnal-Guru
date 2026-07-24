"use server";

import { requireAuth, requireRole } from "@/lib/auth-guard";

import { prisma } from "@/lib/prisma";
import { revalidatePath } from "next/cache";

export async function getKonselingBKList() {
  try {
    await requireAuth(); // Semua yang login bisa melihat data BK sesuai perannya
    return await prisma.konselingBK.findMany({
      include: {
        siswa: {
          include: {
            kelas: true,
          },
        },
        guruBk: true,
      },
      orderBy: {
        tanggal: "desc",
      },
    });
  } catch (error: any) {
    console.error("Error fetching BK list:", error);
    return [];
  }
}

export async function createKonselingBK(data: {
  siswaId: string;
  jenisKonseling: string;
  deskripsi: string;
  solusiTindakLanjut?: string;
  status?: string;
  panggilanOrtu?: boolean;
  tanggalPanggilan?: string;
  noSuratPanggilan?: string;
}) {
  try {
    await requireRole("bk", "manage");
    await prisma.konselingBK.create({
      data: {
        siswaId: data.siswaId,
        jenisKonseling: data.jenisKonseling,
        deskripsi: data.deskripsi,
        solusiTindakLanjut: data.solusiTindakLanjut || "",
        status: data.status || "Dalam Proses",
        panggilanOrtu: Boolean(data.panggilanOrtu),
        tanggalPanggilan: data.tanggalPanggilan ? new Date(data.tanggalPanggilan) : null,
        noSuratPanggilan: data.noSuratPanggilan || null,
      },
    });

    revalidatePath("/dashboard/bk");
    revalidatePath("/dashboard");
    return { success: true };
  } catch (error: any) {
    if (error.message?.includes("Akses ditolak") || error.message?.includes("Sesi")) {
      return { error: error.message };
    }
    return { error: "Terjadi kesalahan pada server. Silakan coba lagi." };
  }
}

export async function updateKonselingBK(
  id: string,
  data: {
    jenisKonseling?: string;
    deskripsi?: string;
    solusiTindakLanjut?: string;
    status?: string;
    panggilanOrtu?: boolean;
    tanggalPanggilan?: string;
    noSuratPanggilan?: string;
  }
) {
  try {
    await requireRole("bk", "manage");
    await prisma.konselingBK.update({
      where: { id },
      data: {
        ...(data.jenisKonseling ? { jenisKonseling: data.jenisKonseling } : {}),
        ...(data.deskripsi ? { deskripsi: data.deskripsi } : {}),
        solusiTindakLanjut: data.solusiTindakLanjut,
        status: data.status,
        panggilanOrtu: Boolean(data.panggilanOrtu),
        tanggalPanggilan: data.tanggalPanggilan ? new Date(data.tanggalPanggilan) : null,
        noSuratPanggilan: data.noSuratPanggilan || null,
      },
    });

    revalidatePath("/dashboard/bk");
    revalidatePath("/dashboard");
    return { success: true };
  } catch (error: any) {
    if (error.message?.includes("Akses ditolak") || error.message?.includes("Sesi")) {
      return { error: error.message };
    }
    return { error: "Terjadi kesalahan pada server. Silakan coba lagi." };
  }
}

export async function deleteKonselingBK(id: string) {
  try {
    await requireRole("bk", "manage");
    await prisma.konselingBK.delete({ where: { id } });
    revalidatePath("/dashboard/bk");
    revalidatePath("/dashboard");
    return { success: true };
  } catch (error: any) {
    if (error.message?.includes("Akses ditolak") || error.message?.includes("Sesi")) {
      return { error: error.message };
    }
    return { error: "Terjadi kesalahan pada server. Silakan coba lagi." };
  }
}

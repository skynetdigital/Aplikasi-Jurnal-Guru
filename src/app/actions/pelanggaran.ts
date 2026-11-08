"use server";

import { requireRole } from "@/lib/auth-guard";

import { prisma } from "@/lib/prisma";
import { revalidatePath } from "next/cache";

export async function createPelanggaran(data: {
  siswaId: string;
  kategori: string;
  namaPelanggaran: string;
  poin: number;
  keterangan?: string;
  pelaporId?: string;
}) {
  try {
    const session = await requireRole("pelanggaran", "report");
    
    // Verifikasi identitas pelapor dari sesi aktif untuk mencegah identity spoofing
    let effectivePelaporId = data.pelaporId || null;
    const loggedInGuru = await prisma.guru.findUnique({
      where: { userId: session.user.id },
    });
    if (loggedInGuru) {
      effectivePelaporId = loggedInGuru.id;
    }

    await prisma.pelanggaranSiswa.create({
      data: {
        siswaId: data.siswaId,
        kategori: data.kategori,
        namaPelanggaran: data.namaPelanggaran,
        poin: Number(data.poin) || 5,
        keterangan: data.keterangan || null,
        pelaporId: effectivePelaporId,
        status: "Dilaporkan",
      },
    });

    revalidatePath("/dashboard/pelanggaran");
    revalidatePath("/dashboard/kesiswaan");
    revalidatePath("/dashboard/bk");
    return { success: true };
  } catch (error: any) {
    if (error.message?.includes("Akses ditolak") || error.message?.includes("Sesi")) {
      return { error: error.message };
    }
    return { error: "Terjadi kesalahan pada server. Silakan coba lagi." };
  }
}

export async function updatePelanggaran(
  id: string,
  data: {
    kategori: string;
    namaPelanggaran: string;
    poin: number;
    keterangan?: string;
    tindakLanjut?: string;
    status: string;
  }
) {
  try {
    await requireRole("pelanggaran", "manage");
    await prisma.pelanggaranSiswa.update({
      where: { id },
      data: {
        kategori: data.kategori,
        namaPelanggaran: data.namaPelanggaran,
        poin: Number(data.poin) || 5,
        keterangan: data.keterangan || null,
        tindakLanjut: data.tindakLanjut || null,
        status: data.status,
      },
    });

    revalidatePath("/dashboard/pelanggaran");
    revalidatePath("/dashboard/kesiswaan");
    revalidatePath("/dashboard/bk");
    return { success: true };
  } catch (error: any) {
    if (error.message?.includes("Akses ditolak") || error.message?.includes("Sesi")) {
      return { error: error.message };
    }
    return { error: "Terjadi kesalahan pada server. Silakan coba lagi." };
  }
}

export async function deletePelanggaran(id: string) {
  try {
    await requireRole("pelanggaran", "manage");
    await prisma.pelanggaranSiswa.delete({ where: { id } });
    revalidatePath("/dashboard/pelanggaran");
    revalidatePath("/dashboard/kesiswaan");
    revalidatePath("/dashboard/bk");
    return { success: true };
  } catch (error: any) {
    if (error.message?.includes("Akses ditolak") || error.message?.includes("Sesi")) {
      return { error: error.message };
    }
    return { error: "Terjadi kesalahan pada server. Silakan coba lagi." };
  }
}

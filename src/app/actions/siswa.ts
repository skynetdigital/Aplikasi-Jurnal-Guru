"use server";

import { requireRole } from "@/lib/auth-guard";

import { prisma } from "@/lib/prisma";
import { revalidatePath } from "next/cache";

export async function createSiswa(formData: FormData) {
  try {
    await requireRole("kbm", "manage");
    const nama = (formData.get("nama") as string)?.trim();
    const nisn = (formData.get("nisn") as string)?.trim();
    const kelasId = formData.get("kelasId") as string;

    if (!nama || !nisn) {
      return { error: "Nama dan NISN wajib diisi!" };
    }

    if (nisn.length < 8 || nisn.length > 12) {
      return { error: "NISN harus terdiri dari 8-12 digit angka!" };
    }

    const exists = await prisma.siswa.findUnique({
      where: { nisn },
    });

    if (exists) {
      return { error: "NISN sudah terdaftar!" };
    }

    await prisma.siswa.create({
      data: {
        nama,
        nisn,
        kelasId: kelasId && kelasId !== "" ? kelasId : null,
      },
    });

    revalidatePath("/dashboard/siswa");
    return { success: true };
  } catch (error: any) {
    if (error.message?.includes("Akses ditolak") || error.message?.includes("Sesi")) {
      return { error: error.message };
    }
    return { error: "Gagal menyimpan data siswa. Pastikan semua data valid." };
  }
}

export async function updateSiswa(id: string, formData: FormData) {
  try {
    await requireRole("kbm", "manage");
    const nama = (formData.get("nama") as string)?.trim();
    const nisn = (formData.get("nisn") as string)?.trim();
    const kelasId = formData.get("kelasId") as string;

    if (!nama || !nisn) {
      return { error: "Nama dan NISN wajib diisi!" };
    }

    // Cek NISN conflict dengan siswa lain
    const conflict = await prisma.siswa.findFirst({
      where: { nisn, NOT: { id } },
    });
    if (conflict) {
      return { error: "NISN sudah digunakan oleh siswa lain!" };
    }

    await prisma.siswa.update({
      where: { id },
      data: {
        nama,
        nisn,
        kelasId: kelasId && kelasId !== "" ? kelasId : null,
      },
    });

    revalidatePath("/dashboard/siswa");
    return { success: true };
  } catch (error: any) {
    if (error.message?.includes("Akses ditolak") || error.message?.includes("Sesi")) {
      return { error: error.message };
    }
    return { error: "Gagal memperbarui data siswa." };
  }
}

export async function deleteSiswa(id: string) {
  try {
    await requireRole("kbm", "manage");
    await prisma.siswa.delete({
      where: { id },
    });
    revalidatePath("/dashboard/siswa");
    return { success: true };
  } catch (error: any) {
    if (error.message?.includes("Akses ditolak") || error.message?.includes("Sesi")) {
      return { error: error.message };
    }
    return { error: "Gagal menghapus siswa. Pastikan tidak ada data terkait yang masih aktif." };
  }
}

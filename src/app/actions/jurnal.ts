"use server";

import { requireRole } from "@/lib/auth-guard";

import { prisma } from "@/lib/prisma";
import { revalidatePath } from "next/cache";

export async function createJurnal(data: {
  tanggal: string;
  kelasId: string;
  mapelId: string;
  guruId: string;
  statusPembelajaran: string;
  jamMulai: string;
  jamSelesai: string;
  materi: string;
  catatan?: string;
}) {
  try {
    const session = await requireRole("jurnal", "write");
    let ta = await prisma.tahunAjaran.findFirst({ where: { isActive: true } });
    if (!ta) {
      ta = await prisma.tahunAjaran.create({
        data: { nama: "2026/2027", semester: 1, isActive: true },
      });
    }

    const tgl = new Date(data.tanggal);

    // Proteksi Identity Spoofing: Guru biasa hanya boleh mengisi atas nama dirinya sendiri
    let effectiveGuruId = data.guruId;
    const canSupervise = ["ADMIN", "KEPALA_SEKOLAH", "WAKA_KURIKULUM", "WAKIL_KEPALA_SEKOLAH"].includes(session.user.role as string);
    if (!canSupervise) {
      const loggedInGuru = await prisma.guru.findUnique({
        where: { userId: session.user.id },
      });
      if (loggedInGuru) {
        effectiveGuruId = loggedInGuru.id;
      }
    }

    await prisma.jurnal.create({
      data: {
        tanggal: tgl,
        kelasId: data.kelasId,
        mapelId: data.mapelId,
        guruId: effectiveGuruId,
        statusPembelajaran: data.statusPembelajaran,
        jamMulai: data.jamMulai,
        jamSelesai: data.jamSelesai,
        materi: data.materi,
        catatan: data.catatan || "",
        tahunAjaranId: ta.id,
      },
    });

    revalidatePath("/dashboard/jurnal");
    return { success: true };
  } catch (error: any) {
    if (error.message?.includes("Akses ditolak") || error.message?.includes("Sesi")) {
      return { error: error.message };
    }
    return { error: "Terjadi kesalahan pada server. Silakan coba lagi." };
  }
}

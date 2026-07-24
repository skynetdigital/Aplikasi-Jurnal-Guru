"use server";

import { requireAuth } from "@/lib/auth-guard";

import { prisma } from "@/lib/prisma";
import { revalidatePath } from "next/cache";
import { DEFAULT_ROLE_PERMISSIONS } from "@/lib/permissions";

export async function getHakAksesMatrix() {
  try {
    await requireAuth();
    const records = await prisma.hakAksesRole.findMany();
    const matrix: Record<string, any> = { ...DEFAULT_ROLE_PERMISSIONS };

    records.forEach((rec) => {
      matrix[rec.role] = rec.permissions;
    });

    return { success: true, matrix };
  } catch (error: any) {
    console.error("Error fetching Hak Akses Matrix:", error);
    return { success: false, matrix: DEFAULT_ROLE_PERMISSIONS };
  }
}

export async function updateHakAksesRole(role: string, permissions: any) {
  try {
    await requireAuth();
    // Hanya ADMIN yang boleh mengubah hak akses
    const session = await (await import("next-auth")).getServerSession(await import("@/lib/auth").then(m => m.authOptions));
    if (session?.user?.role !== "ADMIN") {
      return { error: "Akses ditolak! Hanya Admin yang dapat mengubah Hak Akses Modul." };
    }
    await prisma.hakAksesRole.upsert({
      where: { role: role as any },
      update: { permissions },
      create: {
        role: role as any,
        permissions,
      },
    });

    revalidatePath("/dashboard/pengaturan");
    revalidatePath("/dashboard/jadwal");
    revalidatePath("/dashboard/kesiswaan");
    revalidatePath("/dashboard/bk");
    revalidatePath("/dashboard/pelanggaran");

    return { success: true, message: `Hak Akses Role ${role} berhasil diperbarui!` };
  } catch (error: any) {
    console.error("Error updating Hak Akses Role:", error);
    return { error: "Gagal memperbarui Hak Akses Role. Silakan coba lagi." };
  }
}

export async function resetHakAksesMatrix() {
  try {
    await requireAuth();
    // Hanya ADMIN yang boleh mereset
    const session2 = await (await import("next-auth")).getServerSession(await import("@/lib/auth").then(m => m.authOptions));
    if (session2?.user?.role !== "ADMIN") {
      return { error: "Akses ditolak! Hanya Admin yang dapat mereset Hak Akses." };
    }
    await prisma.hakAksesRole.deleteMany();
    
    revalidatePath("/dashboard/pengaturan");
    revalidatePath("/dashboard/jadwal");
    revalidatePath("/dashboard/kesiswaan");
    revalidatePath("/dashboard/bk");
    revalidatePath("/dashboard/pelanggaran");

    return { success: true, message: "Hak Akses berhasil dikembalikan ke Preset Default Sekolah!" };
  } catch (error: any) {
    console.error("Error resetting Hak Akses Matrix:", error);
    return { error: "Gagal mereset Hak Akses. Silakan coba lagi." };
  }
}

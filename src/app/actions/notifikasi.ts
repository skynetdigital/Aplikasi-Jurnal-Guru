"use server";

import { requireAuth } from "@/lib/auth-guard";
import { requireRole } from "@/lib/auth-guard";

import { prisma } from "@/lib/prisma";
import { revalidatePath } from "next/cache";

// Semua user yang sudah login bisa melihat notifikasi mereka
export async function getNotifikasiForUser(userId?: string, userRole?: string) {
  try {
    await requireAuth();
    const role = userRole || "ALL";
    const notifs = await prisma.notifikasi.findMany({
      where: {
        OR: [
          { targetRole: "ALL" },
          { targetRole: role },
        ],
      },
      orderBy: { createdAt: "desc" },
      take: 30,
    });

    const unreadCount = notifs.filter((n) => !userId || !n.readBy.includes(userId)).length;

    return { notifs, unreadCount };
  } catch (error: any) {
    return { notifs: [], unreadCount: 0 };
  }
}

// Hanya Admin/Kepala Sekolah yang bisa membuat pengumuman
export async function createNotifikasi(data: {
  judul: string;
  pesan: string;
  kategori?: string;
  targetRole?: string;
  link?: string;
  senderNama?: string;
}) {
  try {
    await requireRole("kbm", "manage");
    await prisma.notifikasi.create({
      data: {
        judul: data.judul,
        pesan: data.pesan,
        kategori: data.kategori || "PENGUMUMAN",
        targetRole: data.targetRole || "ALL",
        link: data.link || null,
        senderNama: data.senderNama || "Pihak Sekolah",
      },
    });

    revalidatePath("/dashboard");
    revalidatePath("/dashboard/notifikasi");
    return { success: true };
  } catch (error: any) {
    if (error.message?.includes("Akses ditolak") || error.message?.includes("Sesi")) {
      return { error: error.message };
    }
    return { error: "Terjadi kesalahan pada server. Silakan coba lagi." };
  }
}

// Semua user bisa menandai notifikasi mereka sendiri sebagai sudah dibaca
export async function markNotifikasiAsRead(notifId: string, userId: string) {
  try {
    await requireAuth();
    if (!userId) return { success: true };
    const notif = await prisma.notifikasi.findUnique({ where: { id: notifId } });
    if (!notif) return { success: true };

    if (!notif.readBy.includes(userId)) {
      await prisma.notifikasi.update({
        where: { id: notifId },
        data: {
          readBy: {
            push: userId,
          },
        },
      });
    }

    return { success: true };
  } catch (error: any) {
    return { error: error.message };
  }
}

// Semua user bisa menandai semua notifikasi mereka sebagai sudah dibaca
export async function markAllNotifikasiAsRead(userId: string) {
  try {
    await requireAuth();
    if (!userId) return { success: true };
    const notifs = await prisma.notifikasi.findMany({
      where: {
        NOT: {
          readBy: {
            has: userId,
          },
        },
      },
      select: { id: true, readBy: true },
      take: 50,
      orderBy: { createdAt: "desc" },
    });

    // Batch update menggunakan updateMany-compatible approach
    if (notifs.length > 0) {
      await Promise.all(
        notifs.map((n) =>
          prisma.notifikasi.update({
            where: { id: n.id },
            data: { readBy: { push: userId } },
          })
        )
      );
    }

    revalidatePath("/dashboard/notifikasi");
    return { success: true };
  } catch (error: any) {
    return { error: error.message };
  }
}

// Hanya Admin yang bisa menghapus pengumuman
export async function deleteNotifikasi(notifId: string) {
  try {
    await requireRole("kbm", "manage");
    await prisma.notifikasi.delete({ where: { id: notifId } });
    revalidatePath("/dashboard");
    revalidatePath("/dashboard/notifikasi");
    return { success: true };
  } catch (error: any) {
    if (error.message?.includes("Akses ditolak") || error.message?.includes("Sesi")) {
      return { error: error.message };
    }
    return { error: "Terjadi kesalahan pada server. Silakan coba lagi." };
  }
}

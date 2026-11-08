"use server";

import { requireAuth, requireRole } from "@/lib/auth-guard";

import { prisma } from "@/lib/prisma";
import { revalidatePath } from "next/cache";

import bcrypt from "bcryptjs";

export async function createGuru(formData: FormData) {
  try {
    const session = await requireRole("kbm", "manage"); // Hanya Admin/KS/Waka Kurikulum
    const nama = formData.get("nama") as string;
    const nip = formData.get("nip") as string;
    const roleInput = (formData.get("role") as string) || "GURU_MAPEL";
    const passwordInput = formData.get("password") as string;

    if (!nama || !nip) {
      return { error: "Nama dan NIP/NIY wajib diisi!" };
    }

    // Proteksi Privilege Escalation: Hanya ADMIN yang boleh menetapkan role ADMIN
    if (roleInput === "ADMIN" && session.user.role !== "ADMIN") {
      return { error: "Akses ditolak! Hanya Administrator yang berhak menetapkan role ADMIN." };
    }

    const exists = await prisma.guru.findUnique({
      where: { nip },
    });

    if (exists) {
      return { error: "NIP/NIY sudah terdaftar!" };
    }

    // Cek username (NIP) juga belum dipakai di tabel User
    const existingUser = await prisma.user.findUnique({
      where: { username: nip },
    });
    if (existingUser) {
      return { error: "NIP sudah digunakan sebagai username akun lain!" };
    }

    const plainPassword = passwordInput || "123456";
    const hashedPassword = await bcrypt.hash(plainPassword, 10);

    // Gunakan Prisma transaction agar atomik:
    // jika salah satu gagal, keduanya di-rollback
    await prisma.$transaction(async (tx) => {
      const user = await tx.user.create({
        data: {
          username: nip,
          password: hashedPassword,
          name: nama,
          role: roleInput as any,
          mustChangePassword: true,
        },
      });

      await tx.guru.create({
        data: {
          nama,
          nip,
          userId: user.id,
        },
      });
    });

    revalidatePath("/dashboard/guru");
    return { success: true };
  } catch (error: any) {
    // Jangan expose pesan teknis Prisma ke klien
    if (error.message?.includes("Akses ditolak") || error.message?.includes("Sesi")) {
      return { error: error.message };
    }
    return { error: "Gagal menyimpan data guru. Pastikan semua data valid dan coba lagi." };
  }
}

export async function updateGuru(id: string, formData: FormData) {
  try {
    const session = await requireRole("kbm", "manage");
    const nama = formData.get("nama") as string;
    const nip = formData.get("nip") as string;
    const roleInput = formData.get("role") as string;
    const passwordInput = formData.get("password") as string;

    if (!nama || !nip) {
      return { error: "Nama dan NIP/NIY wajib diisi!" };
    }

    const currentGuru = await prisma.guru.findUnique({
      where: { id },
      include: { user: true },
    });

    if (!currentGuru) return { error: "Data guru tidak ditemukan!" };

    // Proteksi Privilege Escalation: Hanya ADMIN yang boleh menetapkan role ADMIN
    if (roleInput === "ADMIN" && session.user.role !== "ADMIN") {
      return { error: "Akses ditolak! Hanya Administrator yang berhak menetapkan role ADMIN." };
    }

    // Proteksi Akun ADMIN: Non-admin dilarang mengubah akun Administrator
    if (currentGuru.user?.role === "ADMIN" && session.user.role !== "ADMIN") {
      return { error: "Akses ditolak! Akun Administrator hanya dapat diubah oleh sesama Administrator." };
    }

    // Cek apakah NIP baru sudah dipakai guru lain
    if (nip !== currentGuru.nip) {
      const nipConflict = await prisma.guru.findFirst({
        where: { nip, NOT: { id } },
      });
      if (nipConflict) return { error: "NIP/NIY sudah digunakan oleh guru lain!" };
    }

    await prisma.$transaction(async (tx) => {
      await tx.guru.update({
        where: { id },
        data: { nama, nip },
      });

      if (currentGuru.user) {
        let updateData: any = {
          name: nama,
          username: nip,
          ...(roleInput ? { role: roleInput as any } : {}),
        };

        if (passwordInput && passwordInput.trim() !== "") {
          updateData.password = await bcrypt.hash(passwordInput, 10);
          updateData.mustChangePassword = true;
        }

        await tx.user.update({
          where: { id: currentGuru.user.id },
          data: updateData,
        });
      } else {
        const plainPassword = passwordInput || "123456";
        const hashedPassword = await bcrypt.hash(plainPassword, 10);
        const newUser = await tx.user.create({
          data: {
            username: nip,
            password: hashedPassword,
            name: nama,
            role: (roleInput as any) || "GURU_MAPEL",
            mustChangePassword: true,
          },
        });
        await tx.guru.update({
          where: { id },
          data: { userId: newUser.id },
        });
      }
    });

    revalidatePath("/dashboard/guru");
    return { success: true };
  } catch (error: any) {
    if (error.message?.includes("Akses ditolak") || error.message?.includes("Sesi")) {
      return { error: error.message };
    }
    return { error: "Gagal memperbarui data guru. Pastikan semua data valid dan coba lagi." };
  }
}

export async function deleteGuru(id: string) {
  try {
    const session = await requireRole("kbm", "manage");
    const guru = await prisma.guru.findUnique({ where: { id }, include: { user: true } });
    if (!guru) return { error: "Guru tidak ditemukan." };

    // Proteksi Akun ADMIN: Non-admin dilarang menghapus akun Administrator
    if (guru.user?.role === "ADMIN" && session.user.role !== "ADMIN") {
      return { error: "Akses ditolak! Akun Administrator tidak dapat dihapus oleh non-admin." };
    }

    await prisma.$transaction(async (tx) => {
      await tx.guru.delete({
        where: { id },
      });
      if (guru.userId) {
        await tx.user.delete({
          where: { id: guru.userId },
        });
      }
    });
    revalidatePath("/dashboard/guru");
    return { success: true };
  } catch (error: any) {
    if (error.message?.includes("Akses ditolak") || error.message?.includes("Sesi")) {
      return { error: error.message };
    }
    return { error: "Gagal menghapus guru. Pastikan tidak ada data terkait yang masih aktif." };
  }
}

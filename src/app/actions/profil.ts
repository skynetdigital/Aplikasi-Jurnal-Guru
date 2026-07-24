"use server";

import { requireAuth } from "@/lib/auth-guard";

import { prisma } from "@/lib/prisma";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import bcrypt from "bcryptjs";
import { revalidatePath } from "next/cache";

export async function getProfilSaya() {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) return null;

  const user = await prisma.user.findUnique({
    where: { id: session.user.id },
    select: {
      id: true,
      username: true,
      name: true,
      role: true,
      createdAt: true,
      updatedAt: true,
      guru: true,
    },
  });

  return user;
}

export async function updateProfilSaya(formData: FormData) {
  try {
    await requireAuth();
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return { error: "Anda belum login!" };
    }

    const name = formData.get("name") as string;
    const password = formData.get("password") as string;

    if (!name) {
      return { error: "Nama lengkap tidak boleh kosong!" };
    }

    const updateData: any = { name };

    if (password && password.trim() !== "") {
      if (password.length < 6) {
        return { error: "Password minimal 6 karakter!" };
      }
      updateData.password = await bcrypt.hash(password, 10);
    }

    // Update User
    const updatedUser = await prisma.user.update({
      where: { id: session.user.id },
      data: updateData,
    });

    // Update Guru jika role terkait
    await prisma.guru.updateMany({
      where: { userId: session.user.id },
      data: { nama: name },
    });

    revalidatePath("/dashboard/profil");
    revalidatePath("/dashboard");
    return { success: true };
  } catch (error: any) {
    if (error.message?.includes("Akses ditolak") || error.message?.includes("Sesi")) {
      return { error: error.message };
    }
    return { error: "Terjadi kesalahan pada server. Silakan coba lagi." };
  }
}

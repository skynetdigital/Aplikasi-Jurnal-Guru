"use server";

import { requireRole } from "@/lib/auth-guard";

import { prisma } from "@/lib/prisma";
import { revalidatePath } from "next/cache";

export async function updatePengaturanSekolah(formData: FormData) {
  try {
    await requireRole("kbm", "manage");
    const nama = formData.get("nama") as string;
    const alamat = formData.get("alamat") as string;
    const email = formData.get("email") as string;
    const noTelp = formData.get("noTelp") as string;
    const website = formData.get("website") as string;
    const logoUrl = formData.get("logoUrl") as string;
    const kepalaSekolah = formData.get("kepalaSekolah") as string;
    const nipKepalaSekolah = formData.get("nipKepalaSekolah") as string;

    const first = await prisma.pengaturanSekolah.findFirst();

    if (first) {
      await prisma.pengaturanSekolah.update({
        where: { id: first.id },
        data: { nama, alamat, email, noTelp, website, logoUrl, kepalaSekolah, nipKepalaSekolah },
      });
    } else {
      await prisma.pengaturanSekolah.create({
        data: {
          nama: nama || "SMA Negeri 1 Indonesia",
          alamat: alamat || "Jl. Pendidikan No. 123",
          email: email || "info@sekolah.sch.id",
          noTelp: noTelp || "(021) 1234567",
          website: website || "https://sekolah.sch.id",
          logoUrl: logoUrl || "",
          kepalaSekolah: kepalaSekolah || "Dr. H. Ahmad Dahlan, M.Pd.",
          nipKepalaSekolah: nipKepalaSekolah || "197001011995031001",
        },
      });
    }

    revalidatePath("/dashboard/pengaturan");
    return { success: true };
  } catch (error: any) {
    if (error.message?.includes("Akses ditolak") || error.message?.includes("Sesi")) {
      return { error: error.message };
    }
    return { error: "Terjadi kesalahan pada server. Silakan coba lagi." };
  }
}

export async function getPengaturanSekolah() {
  const p = await prisma.pengaturanSekolah.findFirst();
  if (p) return p;
  return {
    nama: "SMA NEGERI 1 INDONESIA",
    alamat: "Jl. Pendidikan Kemerdekaan No. 123, Jakarta Central",
    email: "admin@sekolah.sch.id",
    noTelp: "(021) 555-0199",
    website: "https://sman1indonesia.sch.id",
    logoUrl: "",
    kepalaSekolah: "Dr. H. Ahmad Dahlan, M.Pd.",
    nipKepalaSekolah: "197001011995031001",
  };
}

// Master Data Management Actions for Master Data inside Settings
export async function createMapel(nama: string, kode: string) {
  try {
    await requireRole("kbm", "manage");
    await prisma.mapel.create({ data: { nama, kode } });
    revalidatePath("/dashboard/pengaturan");
    return { success: true };
  } catch (e: any) {
    if (e.message?.includes("Akses ditolak") || e.message?.includes("Sesi")) { return { error: e.message }; }
    return { error: "Terjadi kesalahan pada server. Silakan coba lagi." };
  }
}

export async function createJurusan(nama: string, kode: string) {
  try {
    await requireRole("kbm", "manage");
    await prisma.jurusan.create({ data: { nama, kode } });
    revalidatePath("/dashboard/pengaturan");
    return { success: true };
  } catch (e: any) {
    if (e.message?.includes("Akses ditolak") || e.message?.includes("Sesi")) { return { error: e.message }; }
    return { error: "Terjadi kesalahan pada server. Silakan coba lagi." };
  }
}

export async function createKelas(nama: string, tingkat: number, jurusanId: string) {
  try {
    await requireRole("kbm", "manage");
    let ta = await prisma.tahunAjaran.findFirst({ where: { isActive: true } });
    if (!ta) {
      ta = await prisma.tahunAjaran.create({ data: { nama: "2026/2027", semester: 1, isActive: true } });
    }
    await prisma.kelas.create({
      data: {
        nama,
        tingkat,
        jurusanId,
        tahunAjaranId: ta.id,
      },
    });
    revalidatePath("/dashboard/pengaturan");
    return { success: true };
  } catch (e: any) {
    if (e.message?.includes("Akses ditolak") || e.message?.includes("Sesi")) { return { error: e.message }; }
    return { error: "Terjadi kesalahan pada server. Silakan coba lagi." };
  }
}

export async function createTahunAjaran(nama: string, semester: number, isActive: boolean) {
  try {
    await requireRole("kbm", "manage");
    await prisma.$transaction(async (tx) => {
      if (isActive) {
        await tx.tahunAjaran.updateMany({ data: { isActive: false } });
      }
      await tx.tahunAjaran.create({
        data: { nama, semester, isActive },
      });
    });
    revalidatePath("/dashboard/pengaturan");
    return { success: true };
  } catch (e: any) {
    if (e.message?.includes("Akses ditolak") || e.message?.includes("Sesi")) { return { error: e.message }; }
    return { error: "Terjadi kesalahan pada server. Silakan coba lagi." };
  }
}

export async function setActiveTahunAjaran(id: string) {
  try {
    await requireRole("kbm", "manage");
    await prisma.$transaction(async (tx) => {
      await tx.tahunAjaran.updateMany({ data: { isActive: false } });
      await tx.tahunAjaran.update({
        where: { id },
        data: { isActive: true },
      });
    });
    revalidatePath("/dashboard/pengaturan");
    return { success: true };
  } catch (e: any) {
    if (e.message?.includes("Akses ditolak") || e.message?.includes("Sesi")) { return { error: e.message }; }
    return { error: "Terjadi kesalahan pada server. Silakan coba lagi." };
  }
}

export async function importMapels(data: any[]) {
  try {
    await requireRole("kbm", "manage");
    let count = 0;
    for (const item of data) {
      if (item.nama && item.kode) {
        const kodeStr = String(item.kode).trim().toUpperCase();
        const namaStr = String(item.nama).trim();
        const exists = await prisma.mapel.findUnique({ where: { kode: kodeStr } });
        if (!exists) {
          await prisma.mapel.create({ data: { nama: namaStr, kode: kodeStr } });
          count++;
        }
      }
    }
    revalidatePath("/dashboard/pengaturan");
    return { success: true, count };
  } catch (e: any) {
    if (e.message?.includes("Akses ditolak") || e.message?.includes("Sesi")) { return { error: e.message }; }
    return { error: "Terjadi kesalahan pada server. Silakan coba lagi." };
  }
}

export async function importJurusans(data: any[]) {
  try {
    await requireRole("kbm", "manage");
    let count = 0;
    for (const item of data) {
      if (item.nama && item.kode) {
        const kodeStr = String(item.kode).trim().toUpperCase();
        const namaStr = String(item.nama).trim();
        const exists = await prisma.jurusan.findUnique({ where: { kode: kodeStr } });
        if (!exists) {
          await prisma.jurusan.create({ data: { nama: namaStr, kode: kodeStr } });
          count++;
        }
      }
    }
    revalidatePath("/dashboard/pengaturan");
    return { success: true, count };
  } catch (e: any) {
    if (e.message?.includes("Akses ditolak") || e.message?.includes("Sesi")) { return { error: e.message }; }
    return { error: "Terjadi kesalahan pada server. Silakan coba lagi." };
  }
}

export async function importKelases(data: any[]) {
  try {
    await requireRole("kbm", "manage");
    let count = 0;
    let ta = await prisma.tahunAjaran.findFirst({ where: { isActive: true } });
    if (!ta) {
      ta = await prisma.tahunAjaran.create({ data: { nama: "2026/2027", semester: 1, isActive: true } });
    }

    for (const item of data) {
      if (item.nama && item.jurusan) {
        const namaKelas = String(item.nama).trim();
        const kodeJurusan = String(item.jurusan).trim().toUpperCase();

        let jur = await prisma.jurusan.findUnique({ where: { kode: kodeJurusan } });
        if (!jur) {
          jur = await prisma.jurusan.create({ data: { kode: kodeJurusan, nama: kodeJurusan } });
        }

        let tingkat = parseInt(String(item.tingkat)) || 10;
        const upperKls = namaKelas.toUpperCase();
        if (upperKls.startsWith("XI ") || upperKls.startsWith("11 ")) tingkat = 11;
        else if (upperKls.startsWith("XII ") || upperKls.startsWith("12 ")) tingkat = 12;

        const exists = await prisma.kelas.findFirst({ where: { nama: namaKelas } });
        if (!exists) {
          await prisma.kelas.create({
            data: {
              nama: namaKelas,
              tingkat,
              jurusanId: jur.id,
              tahunAjaranId: ta.id,
            },
          });
          count++;
        }
      }
    }
    revalidatePath("/dashboard/pengaturan");
    return { success: true, count };
  } catch (e: any) {
    if (e.message?.includes("Akses ditolak") || e.message?.includes("Sesi")) { return { error: e.message }; }
    return { error: "Terjadi kesalahan pada server. Silakan coba lagi." };
  }
}

export async function deleteMapel(id: string) {
  try {
    await requireRole("kbm", "manage");
    await prisma.mapel.delete({ where: { id } });
    revalidatePath("/dashboard/pengaturan");
    return { success: true };
  } catch (e: any) {
    if (e.message?.includes("Akses ditolak") || e.message?.includes("Sesi")) { return { error: e.message }; }
    return { error: "Terjadi kesalahan pada server. Silakan coba lagi." };
  }
}

export async function deleteJurusan(id: string) {
  try {
    await requireRole("kbm", "manage");
    await prisma.jurusan.delete({ where: { id } });
    revalidatePath("/dashboard/pengaturan");
    return { success: true };
  } catch (e: any) {
    if (e.message?.includes("Akses ditolak") || e.message?.includes("Sesi")) { return { error: e.message }; }
    return { error: "Terjadi kesalahan pada server. Silakan coba lagi." };
  }
}

export async function deleteKelas(id: string) {
  try {
    await requireRole("kbm", "manage");
    await prisma.kelas.delete({ where: { id } });
    revalidatePath("/dashboard/pengaturan");
    return { success: true };
  } catch (e: any) {
    if (e.message?.includes("Akses ditolak") || e.message?.includes("Sesi")) { return { error: e.message }; }
    return { error: "Terjadi kesalahan pada server. Silakan coba lagi." };
  }
}

export async function updateMapel(id: string, nama: string, kode: string) {
  try {
    await requireRole("kbm", "manage");
    await prisma.mapel.update({
      where: { id },
      data: { nama, kode },
    });
    revalidatePath("/dashboard/pengaturan");
    return { success: true };
  } catch (e: any) {
    if (e.message?.includes("Akses ditolak") || e.message?.includes("Sesi")) { return { error: e.message }; }
    return { error: "Terjadi kesalahan pada server. Silakan coba lagi." };
  }
}

export async function updateJurusan(id: string, nama: string, kode: string) {
  try {
    await requireRole("kbm", "manage");
    await prisma.jurusan.update({
      where: { id },
      data: { nama, kode },
    });
    revalidatePath("/dashboard/pengaturan");
    return { success: true };
  } catch (e: any) {
    if (e.message?.includes("Akses ditolak") || e.message?.includes("Sesi")) { return { error: e.message }; }
    return { error: "Terjadi kesalahan pada server. Silakan coba lagi." };
  }
}

export async function updateKelas(id: string, nama: string, tingkat: number, jurusanId: string) {
  try {
    await requireRole("kbm", "manage");
    await prisma.kelas.update({
      where: { id },
      data: { nama, tingkat, jurusanId },
    });
    revalidatePath("/dashboard/pengaturan");
    return { success: true };
  } catch (e: any) {
    if (e.message?.includes("Akses ditolak") || e.message?.includes("Sesi")) { return { error: e.message }; }
    return { error: "Terjadi kesalahan pada server. Silakan coba lagi." };
  }
}

export async function updateTahunAjaran(id: string, nama: string, semester: number, isActive: boolean) {
  try {
    await requireRole("kbm", "manage");
    await prisma.$transaction(async (tx) => {
      if (isActive) {
        await tx.tahunAjaran.updateMany({ data: { isActive: false } });
      }
      await tx.tahunAjaran.update({
        where: { id },
        data: { nama, semester, isActive },
      });
    });
    revalidatePath("/dashboard/pengaturan");
    return { success: true };
  } catch (e: any) {
    if (e.message?.includes("Akses ditolak") || e.message?.includes("Sesi")) { return { error: e.message }; }
    return { error: "Terjadi kesalahan pada server. Silakan coba lagi." };
  }
}

export async function deleteTahunAjaran(id: string) {
  try {
    await requireRole("kbm", "manage");
    await prisma.tahunAjaran.delete({ where: { id } });
    revalidatePath("/dashboard/pengaturan");
    return { success: true };
  } catch (e: any) {
    if (e.message?.includes("Akses ditolak") || e.message?.includes("Sesi")) { return { error: e.message }; }
    return { error: "Terjadi kesalahan pada server. Silakan coba lagi." };
  }
}

// Master Jam Pelajaran Actions
export async function createJamPelajaran(hari: string, jamKe: number, jamMulai: string, jamSelesai: string, keterangan?: string) {
  try {
    await requireRole("kbm", "manage");
    const targetHari = hari || "Semua Hari";
    const exists = await prisma.jamPelajaran.findUnique({
      where: {
        hari_jamKe: {
          hari: targetHari,
          jamKe,
        },
      },
    });
    if (exists) {
      return { error: `Jam Ke-${jamKe} untuk ${targetHari} sudah terdaftar! Silakan gunakan nomor Jam Ke- lain atau edit jam yang ada.` };
    }
    await prisma.jamPelajaran.create({
      data: { hari: targetHari, jamKe, jamMulai, jamSelesai, keterangan },
    });
    revalidatePath("/dashboard/pengaturan");
    return { success: true };
  } catch (e: any) {
    if (e.message?.includes("Akses ditolak") || e.message?.includes("Sesi")) { return { error: e.message }; }
    return { error: "Terjadi kesalahan pada server. Silakan coba lagi." };
  }
}

export async function updateJamPelajaran(id: string, hari: string, jamKe: number, jamMulai: string, jamSelesai: string, keterangan?: string) {
  try {
    await requireRole("kbm", "manage");
    const targetHari = hari || "Semua Hari";
    const exists = await prisma.jamPelajaran.findFirst({
      where: {
        hari: targetHari,
        jamKe,
        NOT: { id },
      },
    });
    if (exists) {
      return { error: `Jam Ke-${jamKe} untuk ${targetHari} sudah digunakan oleh data lain!` };
    }
    await prisma.jamPelajaran.update({
      where: { id },
      data: { hari: targetHari, jamKe, jamMulai, jamSelesai, keterangan },
    });
    revalidatePath("/dashboard/pengaturan");
    return { success: true };
  } catch (e: any) {
    if (e.message?.includes("Akses ditolak") || e.message?.includes("Sesi")) { return { error: e.message }; }
    return { error: "Terjadi kesalahan pada server. Silakan coba lagi." };
  }
}

export async function deleteJamPelajaran(id: string) {
  try {
    await requireRole("kbm", "manage");
    await prisma.jamPelajaran.delete({ where: { id } });
    revalidatePath("/dashboard/pengaturan");
    return { success: true };
  } catch (e: any) {
    if (e.message?.includes("Akses ditolak") || e.message?.includes("Sesi")) { return { error: e.message }; }
    return { error: "Terjadi kesalahan pada server. Silakan coba lagi." };
  }
}

export async function applyPresetJamPelajaran(presetType: "senin" | "jumat" | "reguler") {
  try {
    await requireRole("kbm", "manage");
    let targetHari = "Semua Hari";
    let presetJam: { jamKe: number; jamMulai: string; jamSelesai: string; keterangan: string }[] = [];

    if (presetType === "senin") {
      targetHari = "Senin";
      presetJam = [
        { jamKe: 1, jamMulai: "07:45", jamSelesai: "08:30", keterangan: "Upacara Bendera 07.00-07.45 | KBM Jam 1" },
        { jamKe: 2, jamMulai: "08:30", jamSelesai: "09:15", keterangan: "KBM Jam Ke-2" },
        { jamKe: 3, jamMulai: "09:15", jamSelesai: "10:00", keterangan: "KBM Jam Ke-3" },
        { jamKe: 4, jamMulai: "10:15", jamSelesai: "11:00", keterangan: "Istirahat 10.00-10.15 | KBM Jam 4" },
        { jamKe: 5, jamMulai: "11:00", jamSelesai: "11:45", keterangan: "KBM Jam Ke-5" },
        { jamKe: 6, jamMulai: "12:30", jamSelesai: "13:15", keterangan: "ISOMA 11.45-12.30 | KBM Jam 6" },
        { jamKe: 7, jamMulai: "13:15", jamSelesai: "14:00", keterangan: "KBM Jam Ke-7" },
        { jamKe: 8, jamMulai: "14:00", jamSelesai: "14:45", keterangan: "KBM Jam Ke-8" },
      ];
    } else if (presetType === "jumat") {
      targetHari = "Jumat";
      presetJam = [
        { jamKe: 1, jamMulai: "07:00", jamSelesai: "07:40", keterangan: "KBM Jam Ke-1 (Jumat Pendek)" },
        { jamKe: 2, jamMulai: "07:40", jamSelesai: "08:20", keterangan: "KBM Jam Ke-2" },
        { jamKe: 3, jamMulai: "08:20", jamSelesai: "09:00", keterangan: "KBM Jam Ke-3" },
        { jamKe: 4, jamMulai: "09:20", jamSelesai: "10:00", keterangan: "Istirahat 09.00-09.20 | KBM Jam 4" },
        { jamKe: 5, jamMulai: "10:00", jamSelesai: "10:40", keterangan: "KBM Jam Ke-5" },
        { jamKe: 6, jamMulai: "10:40", jamSelesai: "11:25", keterangan: "KBM Jam Ke-6 (Persiapan Salat Jumat)" },
      ];
    } else {
      targetHari = "Semua Hari";
      presetJam = [
        { jamKe: 1, jamMulai: "07:00", jamSelesai: "07:45", keterangan: "KBM Jam Ke-1" },
        { jamKe: 2, jamMulai: "07:45", jamSelesai: "08:30", keterangan: "KBM Jam Ke-2" },
        { jamKe: 3, jamMulai: "08:30", jamSelesai: "09:15", keterangan: "KBM Jam Ke-3" },
        { jamKe: 4, jamMulai: "09:15", jamSelesai: "10:00", keterangan: "KBM Jam Ke-4" },
        { jamKe: 5, jamMulai: "10:15", jamSelesai: "11:00", keterangan: "Istirahat 10.00-10.15 | KBM Jam 5" },
        { jamKe: 6, jamMulai: "11:00", jamSelesai: "11:45", keterangan: "KBM Jam Ke-6" },
        { jamKe: 7, jamMulai: "12:30", jamSelesai: "13:15", keterangan: "ISOMA 11.45-12.30 | KBM Jam 7" },
        { jamKe: 8, jamMulai: "13:15", jamSelesai: "14:00", keterangan: "KBM Jam Ke-8" },
        { jamKe: 9, jamMulai: "14:00", jamSelesai: "14:45", keterangan: "KBM Jam Ke-9" },
        { jamKe: 10, jamMulai: "14:45", jamSelesai: "15:30", keterangan: "KBM Jam Ke-10" },
      ];
    }

    for (const j of presetJam) {
      await prisma.jamPelajaran.upsert({
        where: {
          hari_jamKe: {
            hari: targetHari,
            jamKe: j.jamKe,
          },
        },
        update: {
          jamMulai: j.jamMulai,
          jamSelesai: j.jamSelesai,
          keterangan: j.keterangan,
        },
        create: {
          hari: targetHari,
          ...j,
        },
      });
    }

    revalidatePath("/dashboard/pengaturan");
    return { success: true, count: presetJam.length };
  } catch (e: any) {
    if (e.message?.includes("Akses ditolak") || e.message?.includes("Sesi")) { return { error: e.message }; }
    return { error: "Terjadi kesalahan pada server. Silakan coba lagi." };
  }
}

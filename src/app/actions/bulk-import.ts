"use server";

import { requireAuth, requireRole } from "@/lib/auth-guard";

import { prisma } from "@/lib/prisma";
import { revalidatePath } from "next/cache";

import bcrypt from "bcryptjs";

export async function importGurus(data: any[]) {
  try {
    await requireRole("kbm", "import");
    let successCount = 0;

    let taAktif = await prisma.tahunAjaran.findFirst({
      where: { isActive: true },
    });
    if (!taAktif) {
      taAktif = await prisma.tahunAjaran.create({
        data: { nama: "2026/2027", semester: 1, isActive: true },
      });
    }

    const defaultPasswordHash = await bcrypt.hash("123456", 10);

    for (const item of data) {
      if (item.nama && item.nip) {
        const nipStr = String(item.nip).trim();
        const namaStr = String(item.nama).trim();

        // Validasi Role
        let roleVal: any = "GURU_MAPEL";
        if (item.role) {
          const rUpper = String(item.role).trim().toUpperCase();
          if (["KEPALA_SEKOLAH", "WAKIL_KEPALA_SEKOLAH", "WAKA_KURIKULUM", "WAKA_KESISWAAN", "WAKA_SARPRAS", "STAF_KURIKULUM", "WALI_KELAS", "GURU_BK", "GURU_PIKET", "GURU_MAPEL", "PEMBINA_EKSTRA"].includes(rUpper)) {
            roleVal = rUpper;
          }
        }

        // Cek atau buat User untuk akun login
        let user = await prisma.user.findUnique({ where: { username: nipStr } });
        if (!user) {
          user = await prisma.user.create({
            data: {
              username: nipStr,
              password: defaultPasswordHash,
              name: namaStr,
              role: roleVal,
            },
          });
        } else {
          await prisma.user.update({
            where: { id: user.id },
            data: { name: namaStr, role: roleVal },
          });
        }

        let guru = await prisma.guru.findUnique({ where: { nip: nipStr } });
        if (!guru) {
          guru = await prisma.guru.create({
            data: {
              nama: namaStr,
              nip: nipStr,
              userId: user.id,
            },
          });
          successCount++;
        } else {
          await prisma.guru.update({
            where: { id: guru.id },
            data: { nama: namaStr, userId: user.id },
          });
          successCount++;
        }

        // Jika menyertakan kolom mapel diampu
        if (item.mapel && guru) {
          const mapelNama = String(item.mapel).trim();
          let mapelObj = await prisma.mapel.findFirst({
            where: { nama: { equals: mapelNama, mode: "insensitive" } },
          });

          if (!mapelObj) {
            const kodeMapel = mapelNama.substring(0, 5).toUpperCase().replace(/\s+/g, "");
            mapelObj = await prisma.mapel.create({
              data: { nama: mapelNama, kode: kodeMapel },
            });
          }

          let firstKelas = await prisma.kelas.findFirst();
          if (firstKelas && mapelObj) {
            const jadwalExists = await prisma.jadwal.findFirst({
              where: { guruId: guru.id, mapelId: mapelObj.id },
            });

            if (!jadwalExists) {
              await prisma.jadwal.create({
                data: {
                  hari: "Senin",
                  jamMulai: "07:00",
                  jamSelesai: "08:30",
                  guruId: guru.id,
                  mapelId: mapelObj.id,
                  kelasId: firstKelas.id,
                  tahunAjaranId: taAktif.id,
                },
              });
            }
          }
        }
      }
    }

    revalidatePath("/dashboard/guru");
    return { success: true, count: successCount };
  } catch (error: any) {
    if (error.message?.includes("Akses ditolak") || error.message?.includes("Sesi")) {
      return { error: error.message };
    }
    return { error: "Terjadi kesalahan pada server. Silakan coba lagi." };
  }
}

export async function importSiswas(data: any[]) {
  try {
    await requireRole("kbm", "import");
    let successCount = 0;
    
    // Cari atau buat Tahun Ajaran aktif
    let taAktif = await prisma.tahunAjaran.findFirst({
      where: { isActive: true }
    });

    if (!taAktif) {
      taAktif = await prisma.tahunAjaran.create({
        data: {
          nama: "2026/2027",
          semester: 1,
          isActive: true,
        },
      });
    }

    for (const item of data) {
      if (item.nama && item.nisn) {
        const nisnStr = String(item.nisn).trim();
        const namaStr = String(item.nama).trim();

        let resolvedKelasId = null;

        // Jika excel menyertakan kolom kelas
        if (item.kelas) {
          const namaKelas = String(item.kelas).trim();
          const kelasExist = await prisma.kelas.findFirst({
            where: { nama: { equals: namaKelas, mode: "insensitive" } }
          });

          if (kelasExist) {
            resolvedKelasId = kelasExist.id;
          } else if (item.jurusan) {
            // Jika kelas belum ada, buat otomatis beserta jurusannya
            const kodeJurusan = String(item.jurusan).trim().toUpperCase();
            let jur = await prisma.jurusan.findUnique({
              where: { kode: kodeJurusan }
            });

            if (!jur) {
              jur = await prisma.jurusan.create({
                data: { kode: kodeJurusan, nama: kodeJurusan }
              });
            }

            // Ambil tingkat (kelas 10, 11, 12) dari nama kelas
            let tingkat = 10;
            const upperKls = namaKelas.toUpperCase();
            if (upperKls.startsWith("XI ") || upperKls.startsWith("11 ")) tingkat = 11;
            else if (upperKls.startsWith("XII ") || upperKls.startsWith("12 ")) tingkat = 12;

            const newKelas = await prisma.kelas.create({
              data: {
                nama: namaKelas,
                tingkat: tingkat,
                jurusanId: jur.id,
                tahunAjaranId: taAktif.id
              }
            });
            resolvedKelasId = newKelas.id;
          }
        }

        // Cek apakah siswa sudah ada
        const exists = await prisma.siswa.findUnique({
          where: { nisn: nisnStr }
        });

        if (!exists) {
          await prisma.siswa.create({
            data: {
              nama: namaStr,
              nisn: nisnStr,
              kelasId: resolvedKelasId
            }
          });
          successCount++;
        } else {
          // Jika siswa sudah ada tapi belum punya kelas, update kelasnya
          if (resolvedKelasId) {
            await prisma.siswa.update({
              where: { id: exists.id },
              data: { kelasId: resolvedKelasId, nama: namaStr }
            });
            successCount++;
          }
        }
      }
    }
    
    revalidatePath("/dashboard/siswa");
    return { success: true, count: successCount };
  } catch (error: any) {
    if (error.message?.includes("Akses ditolak") || error.message?.includes("Sesi")) {
      return { error: error.message };
    }
    return { error: "Terjadi kesalahan pada server. Silakan coba lagi." };
  }
}

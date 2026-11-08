"use server";

import { prisma } from "@/lib/prisma";
import { requireRole } from "@/lib/auth-guard";

// ==========================================
// EKSTRAKURIKULER
// ==========================================

export async function getEkstrakurikulerList() {
  await requireRole("ekstra", "read");
  return await prisma.ekstrakurikuler.findMany({
    orderBy: { nama: 'asc' },
    include: {
      pembina: {
        include: { guru: true }
      }
    }
  });
}

export async function createEkstrakurikuler(
  data: { kode: string; nama: string; kategori?: string; deskripsi?: string },
  pembinaData?: { isInternal: boolean; guruId?: string; namaEksternal?: string; noTelp?: string }
) {
  try {
    await requireRole("ekstra", "manage");
    const existing = await prisma.ekstrakurikuler.findUnique({ where: { kode: data.kode.trim().toUpperCase() } });
    if (existing) {
      throw new Error(`Kode ekstrakurikuler '${data.kode}' sudah digunakan!`);
    }
    
    const formattedData = {
      ...data,
      kode: data.kode.trim().toUpperCase(),
      nama: data.nama.trim(),
    };

    if (pembinaData) {
      return await prisma.$transaction(async (tx) => {
        const ekstra = await tx.ekstrakurikuler.create({ data: formattedData });
        await tx.pembinaEkstrakurikuler.create({
          data: {
            ekstrakurikulerId: ekstra.id,
            isInternal: pembinaData.isInternal,
            guruId: pembinaData.isInternal ? (pembinaData.guruId || null) : null,
            namaEksternal: !pembinaData.isInternal ? (pembinaData.namaEksternal || null) : null,
            noTelp: pembinaData.noTelp || null
          }
        });
        return ekstra;
      });
    } else {
      return await prisma.ekstrakurikuler.create({ data: formattedData });
    }
  } catch (error: any) {
    throw new Error(error.message || "Gagal membuat ekstrakurikuler.");
  }
}

export async function updateEkstrakurikuler(id: string, data: { kode: string; nama: string; kategori?: string; deskripsi?: string }) {
  try {
    await requireRole("ekstra", "manage");
    const formattedKode = data.kode.trim().toUpperCase();
    const conflict = await prisma.ekstrakurikuler.findFirst({
      where: { kode: formattedKode, NOT: { id } },
    });
    if (conflict) {
      throw new Error(`Kode ekstrakurikuler '${data.kode}' sudah digunakan oleh ekskul lain!`);
    }

    return await prisma.ekstrakurikuler.update({
      where: { id },
      data: {
        ...data,
        kode: formattedKode,
        nama: data.nama.trim(),
      }
    });
  } catch (error: any) {
    throw new Error(error.message || "Gagal memperbarui ekstrakurikuler.");
  }
}

export async function deleteEkstrakurikuler(id: string) {
  try {
    await requireRole("ekstra", "manage");
    return await prisma.ekstrakurikuler.delete({
      where: { id }
    });
  } catch (error: any) {
    throw new Error(error.message || "Gagal menghapus ekstrakurikuler.");
  }
}

export async function importEkstraExcel(dataList: any[]) {
  await requireRole("ekstra", "manage");
  const results = [];
  
  for (const item of dataList) {
    if (!item.kode || !item.nama) continue;
    
    const existing = await prisma.ekstrakurikuler.findUnique({ where: { kode: String(item.kode) } });
    if (!existing) {
      const created = await prisma.ekstrakurikuler.create({
        data: {
          kode: String(item.kode),
          nama: String(item.nama),
          kategori: item.kategori ? String(item.kategori) : "Pilihan",
          deskripsi: item.deskripsi ? String(item.deskripsi) : null,
        }
      });
      
      // Jika ada nama pembina (diasumsikan eksternal)
      if (item.pembina) {
        await prisma.pembinaEkstrakurikuler.create({
          data: {
            ekstrakurikulerId: created.id,
            isInternal: false,
            namaEksternal: String(item.pembina)
          }
        });
      }
      
      results.push(created);
    }
  }
  return { imported: results.length };
}

// ==========================================
// PEMBINA EKSTRAKURIKULER
// ==========================================

export async function createPembinaEkstra(data: { ekstrakurikulerId: string; isInternal: boolean; guruId?: string | null; namaEksternal?: string | null; noTelp?: string | null }) {
  await requireRole("ekstra", "manage");
  return await prisma.pembinaEkstrakurikuler.create({ data });
}

export async function updatePembinaEkstra(id: string, data: { isInternal: boolean; guruId?: string | null; namaEksternal?: string | null; noTelp?: string | null }) {
  await requireRole("ekstra", "manage");
  return await prisma.pembinaEkstrakurikuler.update({
    where: { id },
    data
  });
}

export async function deletePembinaEkstra(id: string) {
  await requireRole("ekstra", "manage");
  return await prisma.pembinaEkstrakurikuler.delete({
    where: { id }
  });
}

// ==========================================
// NILAI EKSTRAKURIKULER
// ==========================================

export async function getNilaiEkstra(kelasId: string, ekstrakurikulerId: string, tahunAjaranId: string) {
  await requireRole("ekstra", "read");
  
  const siswaList = await prisma.siswa.findMany({
    where: { kelasId },
    orderBy: { nama: 'asc' }
  });

  const nilaiList = await prisma.nilaiEkstra.findMany({
    where: { 
      ekstrakurikulerId,
      tahunAjaranId,
      siswaId: { in: siswaList.map(s => s.id) }
    }
  });

  return siswaList.map(siswa => {
    const nilai = nilaiList.find(n => n.siswaId === siswa.id);
    return {
      siswa,
      nilaiId: nilai?.id,
      nilai: nilai?.nilai || "",
      deskripsi: nilai?.deskripsi || ""
    };
  });
}

export async function getRekapNilaiEkstra(kelasId: string, tahunAjaranId: string) {
  await requireRole("ekstra", "read");
  
  const siswaList = await prisma.siswa.findMany({
    where: { kelasId },
    orderBy: { nama: 'asc' }
  });
  
  const nilaiList = await prisma.nilaiEkstra.findMany({
    where: { 
      tahunAjaranId,
      siswaId: { in: siswaList.map(s => s.id) }
    },
    include: {
      ekstrakurikuler: true
    }
  });

  // Susun rekap: { siswa, ekstra: [{ namaEkstra, nilai, deskripsi }] }
  return siswaList.map(siswa => {
    const nilaiSiswa = nilaiList.filter(n => n.siswaId === siswa.id);
    return {
      siswa,
      rekap: nilaiSiswa.map(n => ({
        namaEkstra: n.ekstrakurikuler.nama,
        kodeEkstra: n.ekstrakurikuler.kode,
        nilai: n.nilai,
        deskripsi: n.deskripsi
      }))
    };
  });
}

export async function saveNilaiEkstraBatch(
  ekstrakurikulerId: string,
  tahunAjaranId: string,
  dataList: { siswaId: string; nilai: string; deskripsi?: string }[]
) {
  const session = await (await import("next-auth")).getServerSession(await import("@/lib/auth").then(m => m.authOptions));
  
  // Cek apakah user adalah pembina ekstra ini
  let isPembina = false;
  if (session?.user?.id) {
    const guruUser = await prisma.guru.findUnique({ where: { userId: session.user.id } });
    if (guruUser) {
      const pembinaRec = await prisma.pembinaEkstrakurikuler.findFirst({
        where: {
          ekstrakurikulerId,
          isInternal: true,
          guruId: guruUser.id
        }
      });
      if (pembinaRec) isPembina = true;
    }
  }

  // Jika bukan pembina, pastikan dia punya hak akses global (Waka/Admin)
  if (!isPembina) {
    await requireRole("ekstra", "nilai");
  }
  
  const results = [];
  
  for (const item of dataList) {
    if (!item.nilai || item.nilai.trim() === "") {
      await prisma.nilaiEkstra.deleteMany({
        where: {
          siswaId: item.siswaId,
          ekstrakurikulerId,
          tahunAjaranId
        }
      });
      continue;
    }

    const upsert = await prisma.nilaiEkstra.upsert({
      where: {
        siswaId_ekstrakurikulerId_tahunAjaranId: {
          siswaId: item.siswaId,
          ekstrakurikulerId,
          tahunAjaranId
        }
      },
      update: {
        nilai: item.nilai,
        deskripsi: item.deskripsi
      },
      create: {
        siswaId: item.siswaId,
        ekstrakurikulerId,
        tahunAjaranId,
        nilai: item.nilai,
        deskripsi: item.deskripsi
      }
    });
    results.push(upsert);
  }
  
  return results;
}

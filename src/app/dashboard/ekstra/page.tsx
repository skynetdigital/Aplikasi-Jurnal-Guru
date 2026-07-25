import EkstraClient from "@/components/EkstraClient";
import { getEkstrakurikulerList } from "@/app/actions/ekstra";
import { getPengaturanSekolah } from "@/app/actions/pengaturan";
import { requireRole, getUserPermissions } from "@/lib/auth-guard";
import { prisma } from "@/lib/prisma";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";

export const metadata = {
  title: "Ekstrakurikuler - SIMAS",
  description: "Manajemen Data Ekstrakurikuler dan Nilai",
};

export default async function EkstraPage() {
  const session = await requireRole("ekstra", "read"); // Ensure logged in
  const perms = await getUserPermissions(session.user.role as string);
  const canManageEkstra = !!perms.ekstra?.manage;
  
  // Fetch initial data
  
  const [ekstraList, kelasList, tahunAjaranList, guruList, currentGuru, pengaturan] = await Promise.all([
    getEkstrakurikulerList(),
    prisma.kelas.findMany({ orderBy: [{ tingkat: 'asc' }, { nama: 'asc' }] }),
    prisma.tahunAjaran.findMany({ orderBy: { nama: 'desc' } }),
    prisma.guru.findMany({ orderBy: { nama: 'asc' } }),
    session?.user?.id ? prisma.guru.findUnique({ where: { userId: session.user.id } }) : null,
    getPengaturanSekolah()
  ]);

  return (
    <EkstraClient 
      initialEkstra={ekstraList} 
      kelasList={kelasList}
      tahunAjaranList={tahunAjaranList}
      guruList={guruList}
      currentUserGuruId={currentGuru?.id}
      pengaturan={pengaturan}
      canManageEkstra={canManageEkstra}
    />
  );
}

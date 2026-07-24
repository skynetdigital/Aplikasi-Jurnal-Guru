import { prisma } from "@/lib/prisma";
import { RekapJurnalClient } from "@/components/RekapJurnalClient";

export default async function RekapJurnalPage() {
  const [jurnals, kelases, pengaturan] = await Promise.all([
    prisma.jurnal.findMany({
      include: {
        kelas: true,
        guru: true,
        mapel: true,
      },
      orderBy: { tanggal: "desc" },
    }),
    prisma.kelas.findMany({ orderBy: { nama: "asc" } }),
    prisma.pengaturanSekolah.findFirst(),
  ]);

  return <RekapJurnalClient jurnals={jurnals} kelases={kelases} pengaturan={pengaturan} />;
}

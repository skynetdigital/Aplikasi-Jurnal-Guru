import { prisma } from "@/lib/prisma";
import { TambahSiswaClient } from "@/components/TambahSiswaClient";

export default async function TambahSiswaPage() {
  const kelases = await prisma.kelas.findMany({
    include: {
      jurusan: true,
    },
    orderBy: { nama: "asc" },
  });

  return <TambahSiswaClient kelases={kelases} />;
}

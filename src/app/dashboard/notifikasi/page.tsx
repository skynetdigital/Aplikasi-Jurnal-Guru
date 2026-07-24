import { prisma } from "@/lib/prisma";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { NotifikasiClient } from "@/components/NotifikasiClient";

export const revalidate = 0;

export default async function NotifikasiPage() {
  const session = await getServerSession(authOptions);
  const userRole = session?.user?.role || "GURU";
  const userId = session?.user?.id;
  const currentNama = session?.user?.name || "Pihak Sekolah";

  const notifikasiList = await prisma.notifikasi.findMany({
    where: {
      OR: [
        { targetRole: "ALL" },
        { targetRole: userRole },
      ],
    },
    orderBy: { createdAt: "desc" },
  });

  return (
    <NotifikasiClient
      notifikasiList={notifikasiList}
      userRole={userRole}
      userId={userId}
      currentNama={currentNama}
    />
  );
}

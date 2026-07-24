import { getProfilSaya } from "@/app/actions/profil";
import { ProfilClient } from "@/components/ProfilClient";
import { redirect } from "next/navigation";

export default async function ProfilPage() {
  const user = await getProfilSaya();

  if (!user) {
    redirect("/login");
  }

  return <ProfilClient user={user} />;
}

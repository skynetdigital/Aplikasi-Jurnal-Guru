import { Sidebar } from "@/components/layout/sidebar";
import { TimezoneHeaderBadge } from "@/components/layout/TimezoneHeaderBadge";
import { ThemeToggle } from "@/components/ThemeToggle";
import { NotificationHeaderBell } from "@/components/layout/NotificationHeaderBell";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { getUserPermissions } from "@/lib/auth-guard";
import { BottomNavigation } from "@/components/organisms/BottomNavigation";
import { TopAppBar } from "@/components/organisms/TopAppBar";

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await getServerSession(authOptions);
  const role = session?.user?.role || "GURU_MAPEL";
  const permissions = await getUserPermissions(role);

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 flex transition-colors duration-300">
      <Sidebar permissions={permissions} />
      <div className="flex-1 lg:ml-72 flex flex-col min-h-screen transition-all duration-300 pb-20 sm:pb-0">
        {/* Desktop Header */}
        <header className="hidden sm:flex h-16 bg-white/80 dark:bg-slate-900/80 backdrop-blur-md border-b border-slate-200/80 dark:border-slate-800 pl-16 pr-4 lg:px-6 items-center justify-between sticky top-0 z-30 transition-colors duration-300 print:hidden">
          <div className="flex items-center gap-2 text-xs font-semibold text-slate-500 dark:text-slate-400">
            <span>Sistem Informasi Manajemen Sekolah</span>
          </div>
          <div className="flex items-center gap-3">
            <TimezoneHeaderBadge />
            <NotificationHeaderBell />
            <ThemeToggle />
          </div>
        </header>

        {/* Mobile App Bar */}
        <div className="block sm:hidden print:hidden">
          <TopAppBar title="Sistem Informasi Manajemen Sekolah" showAvatar={false} />
        </div>

        <main className="flex-1 p-4 lg:p-8 w-full max-w-7xl mx-auto">
          {children}
        </main>
      </div>

      <BottomNavigation role={role} />
    </div>
  );
}

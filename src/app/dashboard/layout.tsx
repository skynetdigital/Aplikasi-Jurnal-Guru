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
    <div className="min-h-screen w-full max-w-full overflow-x-hidden bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 flex transition-colors duration-250">
      {/* M3 Navigation Drawer */}
      <Sidebar permissions={permissions} />

      {/* Main Content Area */}
      <div className="flex-1 min-w-0 max-w-full overflow-x-hidden lg:ml-72 flex flex-col min-h-screen transition-all duration-200 pb-28 sm:pb-8">
        
        {/* Desktop Header (M3 Tonal App Bar) */}
        <header className="hidden sm:flex h-16 bg-white/90 dark:bg-slate-900/90 backdrop-blur-md border-b border-slate-200/80 dark:border-slate-800 px-6 items-center justify-between sticky top-0 z-30 transition-colors print:hidden">
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold text-slate-700 dark:text-slate-300 tracking-tight">
              Sistem Informasi Manajemen Sekolah (SIMAS)
            </span>
          </div>
          <div className="flex items-center gap-2.5">
            <TimezoneHeaderBadge />
            <NotificationHeaderBell />
            <ThemeToggle />
          </div>
        </header>

        {/* Mobile Top App Bar (M3 Mobile-First with Notifications & Dark Mode Toggle) */}
        <div className="block sm:hidden print:hidden w-full max-w-full">
          <TopAppBar 
            title="SIMAS" 
            showAvatar={false} 
          />
        </div>

        {/* Body Content Container (Mobile-first padding) */}
        <main className="flex-1 min-w-0 max-w-full w-full px-3.5 py-4 sm:p-6 lg:p-8 mx-auto">
          {children}
        </main>
      </div>

      {/* Mobile M3 Navigation Bar with Quick Actions BottomSheet */}
      <BottomNavigation role={role} />
    </div>
  );
}

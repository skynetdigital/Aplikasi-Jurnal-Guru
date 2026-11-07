import { prisma } from "@/lib/prisma";
import { 
  Users, 
  School, 
  CalendarCheck, 
  AlertTriangle, 
  ShieldAlert, 
  PhoneCall, 
  Megaphone, 
  Clock, 
  ExternalLink, 
  ArrowRight, 
  FileText,
  CalendarDays
} from "lucide-react";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import Link from "next/link";

export const revalidate = 60; // ISR Cache 60 detik (Meringankan beban database saat diakses bersamaan)

export default async function DashboardPage() {
  const session = await getServerSession(authOptions);
  const userRole = session?.user?.role || "GURU_MAPEL";
  const userId = session?.user?.id;
  const username = session?.user?.username;

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const tomorrow = new Date(today);
  tomorrow.setDate(tomorrow.getDate() + 1);

  // Tentukan scope kelas yang diizinkan untuk Wali Kelas
  let waliKelasIds: string[] | null = null;
  let isWaliKelasOnly = false;

  if (userRole === "WALI_KELAS") {
    isWaliKelasOnly = true;
    const guru = await prisma.guru.findFirst({
      where: {
        OR: [{ userId }, { nip: username }],
      },
      include: {
        kelasWali: true,
      },
    });
    if (guru) {
      waliKelasIds = guru.kelasWali.map((k) => k.id);
    } else {
      waliKelasIds = [];
    }
  }

  // Fetch Real-time Counts & Pengumuman Terbaru
  const [jumlahSiswa, jumlahKelas, absensiHariIni, redFlagDetails, pengumumanTerbaru] = await Promise.all([
    prisma.siswa.count({
      where: waliKelasIds !== null ? { kelasId: { in: waliKelasIds } } : {},
    }),
    prisma.kelas.count({
      where: waliKelasIds !== null ? { id: { in: waliKelasIds } } : {},
    }),
    prisma.absensiSiswa.findMany({
      where: {
        status: { in: ["SAKIT", "IZIN", "ALPA"] },
        absensi: {
          tanggal: {
            gte: today,
            lt: tomorrow,
          },
          ...(waliKelasIds !== null ? { kelasId: { in: waliKelasIds } } : {}),
        },
      },
      include: {
        siswa: {
          include: {
            kelas: true,
          },
        },
      },
    }),
    // Query data ketidakhadiran kumulatif untuk Red-Flag Warning System
    prisma.absensiSiswa.findMany({
      where: {
        status: { in: ["SAKIT", "IZIN", "ALPA"] },
        siswa: {
          ...(waliKelasIds !== null ? { kelasId: { in: waliKelasIds } } : {}),
        },
      },
      include: {
        siswa: {
          include: {
            kelas: true,
          },
        },
      },
    }),
    // Query 4 Pengumuman Global Terbaru
    prisma.notifikasi.findMany({
      where: {
        OR: [
          { targetRole: "ALL" },
          { targetRole: userRole },
        ],
      },
      orderBy: { createdAt: "desc" },
      take: 4,
    }),
  ]);

  // Kelompokkan data akumulasi ketidakhadiran per siswa
  const studentAbsenceMap: {
    [siswaId: string]: {
      siswa: any;
      alpa: number;
      sakitIzin: number;
    };
  } = {};

  redFlagDetails.forEach((item) => {
    const sId = item.siswaId;
    if (!studentAbsenceMap[sId]) {
      studentAbsenceMap[sId] = {
        siswa: item.siswa,
        alpa: 0,
        sakitIzin: 0,
      };
    }
    if (item.status === "ALPA") {
      studentAbsenceMap[sId].alpa += 1;
    } else {
      studentAbsenceMap[sId].sakitIzin += 1;
    }
  });

  // Filter siswa yang memenuhi kriteria Red-Flag (Alpa >= 3 atau Sakit/Izin >= 5)
  const redFlagList = Object.values(studentAbsenceMap).filter(
    (item) => item.alpa >= 3 || item.sakitIzin >= 5
  ).sort((a, b) => b.alpa - a.alpa || b.sakitIzin - a.sakitIzin);

  const formattedDate = new Date().toLocaleDateString("id-ID", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric"
  });

  return (
    <div className="space-y-5 sm:space-y-6 animate-in fade-in duration-300">
      
      {/* 1. M3 Expressive Hero Card (Mobile-First) */}
      <div className="bg-gradient-to-br from-blue-700 via-blue-800 to-indigo-900 rounded-[28px] p-5 sm:p-8 text-white shadow-lg shadow-blue-900/20 relative overflow-hidden">
        {/* Subtle decorative circles */}
        <div className="absolute top-0 right-0 -mr-10 -mt-10 w-44 h-44 rounded-full bg-white/10 blur-2xl pointer-events-none" />
        <div className="absolute bottom-0 right-1/3 w-28 h-28 rounded-full bg-cyan-400/15 blur-xl pointer-events-none" />
        
        <div className="relative z-10 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-white/15 backdrop-blur-md rounded-full text-[11px] font-semibold text-blue-100 border border-white/20 mb-2.5">
              <School size={13} />
              <span>{userRole.replace(/_/g, " ")}</span>
            </div>
            
            <h1 className="text-xl sm:text-2xl md:text-3xl font-extrabold tracking-tight">
              Halo, {username === "admin" ? "Administrator" : session?.user?.name || "Bapak/Ibu Guru"} 👋
            </h1>
            
            <p className="text-xs sm:text-sm text-blue-100/90 mt-1 flex items-center gap-1.5">
              <CalendarDays size={14} className="text-blue-200" />
              <span>{formattedDate}</span>
            </p>
          </div>

          {isWaliKelasOnly && (
            <div className="sm:self-end">
              <span className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-cyan-400/20 backdrop-blur-md text-cyan-200 text-xs font-semibold rounded-2xl border border-cyan-300/30">
                📌 Mode Wali Kelas Aktif
              </span>
            </div>
          )}
        </div>
      </div>

      {/* 2. Quick Actions (PILIHAN CEPAT FITUR UTAMA - MOBILE FIRST & DESKTOP) */}
      <div className="grid grid-cols-4 gap-2.5 sm:gap-4">
        {[
          { 
            name: "Presensi", 
            icon: CalendarCheck, 
            bg: "bg-blue-50 dark:bg-blue-950/60",
            iconColor: "text-blue-600 dark:text-blue-400",
            border: "border-blue-100 dark:border-blue-900/40",
            href: "/dashboard/absensi" 
          },
          { 
            name: "Jurnal", 
            icon: FileText, 
            bg: "bg-emerald-50 dark:bg-emerald-950/60",
            iconColor: "text-emerald-600 dark:text-emerald-400",
            border: "border-emerald-100 dark:border-emerald-900/40",
            href: "/dashboard/jurnal" 
          },
          { 
            name: "Pelanggaran", 
            icon: AlertTriangle, 
            bg: "bg-rose-50 dark:bg-rose-950/60",
            iconColor: "text-rose-600 dark:text-rose-400",
            border: "border-rose-100 dark:border-rose-900/40",
            href: "/dashboard/pelanggaran" 
          },
          { 
            name: "Siswa", 
            icon: Users, 
            bg: "bg-amber-50 dark:bg-amber-950/60",
            iconColor: "text-amber-600 dark:text-amber-400",
            border: "border-amber-100 dark:border-amber-900/40",
            href: "/dashboard/siswa" 
          },
        ].map((action, idx) => {
          const ActionIcon = action.icon;
          return (
            <Link 
              key={idx} 
              href={action.href} 
              className={`flex flex-col items-center justify-center p-3 sm:p-4 rounded-2xl sm:rounded-3xl border ${action.border} ${action.bg} transition-all duration-200 hover:shadow-md active:scale-95 group focus:outline-none`}
            >
              <div className={`p-2.5 sm:p-3 rounded-2xl ${action.iconColor} transition-transform group-hover:scale-110`}>
                <ActionIcon size={22} className="sm:w-6 sm:h-6" />
              </div>
              <span className="text-[11px] sm:text-xs font-bold text-slate-800 dark:text-slate-200 text-center mt-1 truncate w-full">
                {action.name}
              </span>
            </Link>
          );
        })}
      </div>

      {/* 3. Section Title & Stat Cards (M3 Elevated Cards - 2 cols on mobile, 4 on desktop) */}
      <div className="space-y-3">
        <div className="flex items-center justify-between px-1">
          <h2 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white">
            Ringkasan Statistik
          </h2>
          <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
            Real-time update
          </span>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
          {/* Total Siswa */}
          <div className="bg-white dark:bg-slate-900 p-4 sm:p-5 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-xs flex items-center gap-3.5 transition-colors">
            <div className="w-11 h-11 rounded-2xl bg-blue-50 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400 flex items-center justify-center shrink-0">
              <Users size={22} />
            </div>
            <div className="min-w-0">
              <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400 truncate">
                {isWaliKelasOnly ? "Siswa Kelas Wali" : "Total Siswa"}
              </p>
              <h3 className="text-xl sm:text-2xl font-extrabold text-slate-900 dark:text-white">
                {jumlahSiswa}
              </h3>
            </div>
          </div>

          {/* Total Kelas */}
          <div className="bg-white dark:bg-slate-900 p-4 sm:p-5 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-xs flex items-center gap-3.5 transition-colors">
            <div className="w-11 h-11 rounded-2xl bg-cyan-50 dark:bg-cyan-950/60 text-cyan-600 dark:text-cyan-400 flex items-center justify-center shrink-0">
              <School size={22} />
            </div>
            <div className="min-w-0">
              <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400 truncate">
                {isWaliKelasOnly ? "Kelas Binaan" : "Total Rombel"}
              </p>
              <h3 className="text-xl sm:text-2xl font-extrabold text-slate-900 dark:text-white">
                {jumlahKelas}
              </h3>
            </div>
          </div>

          {/* Siswa Absen Hari Ini */}
          <div className="bg-white dark:bg-slate-900 p-4 sm:p-5 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-xs flex items-center gap-3.5 transition-colors">
            <div className="w-11 h-11 rounded-2xl bg-rose-50 dark:bg-rose-950/60 text-rose-600 dark:text-rose-400 flex items-center justify-center shrink-0">
              <AlertTriangle size={22} />
            </div>
            <div className="min-w-0">
              <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400 truncate">
                Absen Hari Ini
              </p>
              <h3 className="text-xl sm:text-2xl font-extrabold text-rose-600 dark:text-rose-400">
                {absensiHariIni.length} <span className="text-xs font-normal text-slate-500 dark:text-slate-400">Siswa</span>
              </h3>
            </div>
          </div>

          {/* Red-Flag BK */}
          <div className="bg-white dark:bg-slate-900 p-4 sm:p-5 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-xs flex items-center gap-3.5 transition-colors">
            <div className="w-11 h-11 rounded-2xl bg-amber-50 dark:bg-amber-950/60 text-amber-600 dark:text-amber-400 flex items-center justify-center shrink-0">
              <ShieldAlert size={22} />
            </div>
            <div className="min-w-0">
              <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400 truncate">
                Red-Flag BK
              </p>
              <h3 className="text-xl sm:text-2xl font-extrabold text-amber-600 dark:text-amber-400">
                {redFlagList.length} <span className="text-xs font-normal text-slate-500 dark:text-slate-400">Siswa</span>
              </h3>
            </div>
          </div>
        </div>
      </div>

      {/* 4. WIDGET PENGUMUMAN & INFORMASI TERBARU (M3 Card Container) */}
      <div className="bg-white dark:bg-slate-900 rounded-[24px] border border-slate-200/80 dark:border-slate-800 shadow-xs p-5 sm:p-6 space-y-4">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2 border-b border-slate-100 dark:border-slate-800 pb-3">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-2xl bg-blue-100 dark:bg-blue-900/40 text-blue-700 dark:text-blue-300">
              <Megaphone size={18} />
            </div>
            <div>
              <h2 className="font-bold text-slate-900 dark:text-white text-sm sm:text-base">
                Pengumuman & Informasi Sekolah
              </h2>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                Pemberitahuan resmi dan agenda kegiatan sekolah.
              </p>
            </div>
          </div>

          <Link
            href="/dashboard/notifikasi"
            className="text-xs font-bold text-blue-600 dark:text-blue-400 hover:underline flex items-center gap-1 self-end sm:self-auto pt-1 sm:pt-0"
          >
            Semua Pengumuman <ArrowRight size={13} />
          </Link>
        </div>

        {pengumumanTerbaru.length === 0 ? (
          <div className="py-6 text-center text-xs text-slate-400">
            Belum ada pengumuman terbaru yang disiarkan.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {pengumumanTerbaru.map((n) => (
              <div
                key={n.id}
                className="p-3.5 sm:p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200/60 dark:border-slate-800 space-y-2 hover:border-blue-200 dark:hover:border-blue-800 transition-all"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className={`px-2.5 py-0.5 text-[10px] font-bold rounded-full ${
                    n.kategori === "PERINGATAN" ? "bg-rose-100 text-rose-800 dark:bg-rose-950/60 dark:text-rose-300" :
                    n.kategori === "JADWAL" ? "bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300" :
                    "bg-blue-100 text-blue-800 dark:bg-blue-950/60 dark:text-blue-300"
                  }`}>
                    {n.kategori}
                  </span>

                  <span className="text-[10px] font-medium text-slate-400 dark:text-slate-400 flex items-center gap-1">
                    <Clock size={11} />
                    {new Date(n.createdAt).toLocaleDateString("id-ID", {
                      day: "numeric",
                      month: "short",
                      hour: "2-digit",
                      minute: "2-digit",
                    })}
                  </span>
                </div>

                <h3 className="font-bold text-xs sm:text-sm text-slate-900 dark:text-white line-clamp-1">{n.judul}</h3>
                <p className="text-xs text-slate-600 dark:text-slate-300 line-clamp-2 leading-relaxed">
                  {n.pesan}
                </p>

                <div className="pt-1 flex items-center justify-between text-[11px]">
                  <span className="text-[10px] font-medium text-slate-400 dark:text-slate-400">
                    Oleh: <span className="text-blue-600 dark:text-blue-400 font-bold">{n.senderNama || "Sekolah"}</span>
                  </span>
                  {n.link && (
                    <Link
                      href={n.link}
                      className="text-blue-600 dark:text-blue-400 font-bold hover:underline inline-flex items-center gap-0.5 text-[11px]"
                    >
                      Buka Tautan <ExternalLink size={11} />
                    </Link>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* 5. WIDGET RED-FLAG PERINGATAN DINI BK (Responsive: Mobile Cards + Desktop Table) */}
      {redFlagList.length > 0 && (
        <div className="bg-gradient-to-br from-rose-50/80 to-amber-50/50 dark:from-rose-950/30 dark:to-slate-900 rounded-[24px] border border-rose-200 dark:border-rose-900/50 p-4 sm:p-6 shadow-xs space-y-4">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-rose-600 text-white rounded-2xl shadow-sm shrink-0">
              <ShieldAlert size={20} className="animate-pulse" />
            </div>
            <div>
              <h2 className="font-bold text-rose-950 dark:text-rose-200 text-sm sm:text-base flex items-center gap-1.5">
                Peringatan Dini Siswa Red-Flag ({redFlagList.length} Siswa)
              </h2>
              <p className="text-[11px] text-rose-700 dark:text-rose-300">
                Perlu perhatian Wali Kelas & Guru BK (Alpa ≥ 3x atau Sakit/Izin ≥ 5x).
              </p>
            </div>
          </div>

          {/* MOBILE VIEW: Touch-friendly cards */}
          <div className="block sm:hidden space-y-2.5">
            {redFlagList.map((item, idx) => (
              <div 
                key={item.siswa.id}
                className="bg-white dark:bg-slate-900 p-3.5 rounded-2xl border border-rose-100 dark:border-rose-900/40 shadow-xs space-y-2"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <span className="text-[10px] font-bold text-slate-400">#{idx + 1} NISN: {item.siswa.nisn || "-"}</span>
                    <h3 className="text-sm font-bold text-slate-900 dark:text-white truncate">
                      {item.siswa.nama}
                    </h3>
                  </div>
                  <span className="px-2 py-0.5 bg-blue-50 dark:bg-blue-950 text-blue-700 dark:text-blue-300 text-[11px] font-bold rounded-lg shrink-0">
                    {item.siswa.kelas?.nama || "-"}
                  </span>
                </div>

                <div className="flex items-center justify-between gap-2 text-xs py-1 border-t border-b border-rose-50 dark:border-slate-800">
                  <div>
                    <span className="text-slate-500 dark:text-slate-400 text-[10px] block">Alpa:</span>
                    <span className="font-bold text-rose-600 dark:text-rose-400">
                      {item.alpa > 0 ? `${item.alpa} Hari` : "-"}
                    </span>
                  </div>
                  <div>
                    <span className="text-slate-500 dark:text-slate-400 text-[10px] block">Sakit / Izin:</span>
                    <span className="font-bold text-amber-600 dark:text-amber-400">
                      {item.sakitIzin > 0 ? `${item.sakitIzin} Hari` : "-"}
                    </span>
                  </div>
                  <div className="text-right">
                    <span className="text-slate-500 dark:text-slate-400 text-[10px] block">Status Risiko:</span>
                    {item.alpa >= 3 ? (
                      <span className="text-[10px] font-bold text-rose-600 dark:text-rose-400">🔴 Kritis</span>
                    ) : (
                      <span className="text-[10px] font-bold text-amber-600 dark:text-amber-400">🟡 Waspada</span>
                    )}
                  </div>
                </div>

                <div className="pt-1 flex justify-end">
                  <span className="w-full text-center py-2 bg-blue-600 text-white rounded-xl text-xs font-semibold inline-flex items-center justify-center gap-1.5 shadow-xs">
                    <PhoneCall size={13} />
                    Panggilan Ortu / SP
                  </span>
                </div>
              </div>
            ))}
          </div>

          {/* DESKTOP VIEW: Full Data Table */}
          <div className="hidden sm:block overflow-x-auto bg-white dark:bg-slate-900 rounded-2xl border border-rose-100 dark:border-rose-900/30">
            <table className="w-full text-left text-sm text-slate-600 dark:text-slate-300">
              <thead className="bg-rose-100/50 dark:bg-rose-950/60 text-rose-900 dark:text-rose-200 text-xs uppercase font-semibold">
                <tr>
                  <th className="px-4 py-3">No</th>
                  <th className="px-4 py-3">NISN</th>
                  <th className="px-4 py-3">Nama Siswa</th>
                  <th className="px-4 py-3">Kelas</th>
                  <th className="px-4 py-3 text-center">Alpa</th>
                  <th className="px-4 py-3 text-center">Sakit/Izin</th>
                  <th className="px-4 py-3 text-center">Risiko</th>
                  <th className="px-4 py-3 text-center">Tindak Lanjut</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-rose-100/40 dark:divide-slate-800">
                {redFlagList.map((item, idx) => (
                  <tr key={item.siswa.id} className="hover:bg-rose-50/30 dark:hover:bg-slate-800/50 transition-colors">
                    <td className="px-4 py-3 font-medium text-slate-900 dark:text-white">{idx + 1}</td>
                    <td className="px-4 py-3">{item.siswa.nisn || "-"}</td>
                    <td className="px-4 py-3 font-bold text-slate-900 dark:text-white">{item.siswa.nama}</td>
                    <td className="px-4 py-3">
                      <span className="px-2.5 py-0.5 bg-blue-50 dark:bg-blue-950 text-blue-700 dark:text-blue-300 text-xs font-semibold rounded-lg">
                        {item.siswa.kelas?.nama || "-"}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-center font-bold text-rose-600 dark:text-rose-400">
                      {item.alpa > 0 ? `${item.alpa} Hari` : "-"}
                    </td>
                    <td className="px-4 py-3 text-center font-bold text-amber-600 dark:text-amber-400">
                      {item.sakitIzin > 0 ? `${item.sakitIzin} Hari` : "-"}
                    </td>
                    <td className="px-4 py-3 text-center">
                      {item.alpa >= 3 ? (
                        <span className="px-2.5 py-1 bg-rose-100 dark:bg-rose-950 text-rose-700 dark:text-rose-300 text-xs font-bold rounded-full inline-flex items-center gap-1">
                          🔴 Kritis
                        </span>
                      ) : (
                        <span className="px-2.5 py-1 bg-amber-100 dark:bg-amber-950 text-amber-700 dark:text-amber-300 text-xs font-bold rounded-full inline-flex items-center gap-1">
                          🟡 Waspada
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-3 text-center">
                      <span className="px-3 py-1 bg-blue-600 text-white rounded-full text-xs font-semibold inline-flex items-center gap-1.5 shadow-xs">
                        <PhoneCall size={12} />
                        Panggilan Ortu / SP
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* 6. TABEL SISWA TIDAK HADIR HARI INI (Responsive: Mobile Cards + Desktop Table) */}
      <div className="bg-white dark:bg-slate-900 rounded-[24px] border border-slate-200/80 dark:border-slate-800 shadow-xs overflow-hidden transition-colors">
        <div className="p-4 sm:p-5 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <CalendarCheck className="text-blue-600 dark:text-blue-400" size={19} />
            <h2 className="font-bold text-slate-900 dark:text-white text-sm sm:text-base">
              Siswa Tidak Hadir Hari Ini
            </h2>
          </div>
          <span className="text-[11px] px-2.5 py-1 bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 font-semibold rounded-full">
            {absensiHariIni.length} Siswa
          </span>
        </div>

        {absensiHariIni.length === 0 ? (
          <div className="p-8 text-center text-slate-400 dark:text-slate-500">
            <p className="font-bold text-slate-700 dark:text-slate-300 text-sm">Semua Siswa Hadir Hari Ini 🎉</p>
            <p className="text-xs mt-1">Tidak ada data ketidakhadiran (Sakit / Izin / Alpa).</p>
          </div>
        ) : (
          <>
            {/* MOBILE VIEW: Student cards */}
            <div className="block sm:hidden divide-y divide-slate-100 dark:divide-slate-800 p-2">
              {absensiHariIni.map((item, idx) => (
                <div key={item.id} className="p-3 space-y-1.5">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <span className="text-[10px] text-slate-400 font-semibold">#{idx + 1} NISN: {item.siswa.nisn || "-"}</span>
                      <h4 className="text-xs font-bold text-slate-900 dark:text-white truncate">
                        {item.siswa.nama}
                      </h4>
                    </div>
                    <span className={`px-2 py-0.5 text-[10px] font-bold rounded-full shrink-0 ${
                      item.status === "SAKIT" ? "bg-amber-100 text-amber-800 dark:bg-amber-950/70 dark:text-amber-300" :
                      item.status === "IZIN" ? "bg-blue-100 text-blue-800 dark:bg-blue-950/70 dark:text-blue-300" : 
                      "bg-rose-100 text-rose-800 dark:bg-rose-950/70 dark:text-rose-300"
                    }`}>
                      {item.status}
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400">
                    <span>Kelas: <strong className="text-slate-800 dark:text-slate-200">{item.siswa.kelas?.nama || "-"}</strong></span>
                    <span className="italic">{item.keterangan || "Tanpa keterangan"}</span>
                  </div>
                </div>
              ))}
            </div>

            {/* DESKTOP VIEW: Table */}
            <div className="hidden sm:block overflow-x-auto">
              <table className="w-full text-left text-sm text-slate-600 dark:text-slate-300">
                <thead className="bg-slate-50 dark:bg-slate-800/60 text-slate-700 dark:text-slate-200 text-xs uppercase font-semibold">
                  <tr>
                    <th className="px-5 py-3">No</th>
                    <th className="px-5 py-3">NISN</th>
                    <th className="px-5 py-3">Nama Siswa</th>
                    <th className="px-5 py-3">Kelas</th>
                    <th className="px-5 py-3">Status</th>
                    <th className="px-5 py-3">Keterangan</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {absensiHariIni.map((item, idx) => (
                    <tr key={item.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/50 transition-colors">
                      <td className="px-5 py-3 font-medium text-slate-900 dark:text-white">{idx + 1}</td>
                      <td className="px-5 py-3">{item.siswa.nisn || "-"}</td>
                      <td className="px-5 py-3 font-semibold text-slate-900 dark:text-white">{item.siswa.nama}</td>
                      <td className="px-5 py-3">{item.siswa.kelas?.nama || "-"}</td>
                      <td className="px-5 py-3">
                        <span className={`px-2.5 py-0.5 text-xs font-bold rounded-full ${
                          item.status === "SAKIT" ? "bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300" :
                          item.status === "IZIN" ? "bg-blue-100 text-blue-800 dark:bg-blue-950/60 dark:text-blue-300" : 
                          "bg-rose-100 text-rose-800 dark:bg-rose-950/60 dark:text-rose-300"
                        }`}>
                          {item.status}
                        </span>
                      </td>
                      <td className="px-5 py-3 text-xs text-slate-500 dark:text-slate-400">{item.keterangan || "-"}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}
      </div>

    </div>
  );
}

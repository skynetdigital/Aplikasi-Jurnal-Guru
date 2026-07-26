import { prisma } from "@/lib/prisma";
import { Users, GraduationCap, School, CalendarCheck, AlertTriangle, ShieldAlert, PhoneCall, CheckCircle2, Megaphone, Clock, ExternalLink, ArrowRight, FileText } from "lucide-react";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import Link from "next/link";

export const revalidate = 60; // ISR Cache 60 detik (Meringankan beban database 99% saat diakses massal)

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
  const [jumlahSiswa, jumlahKelas, jumlahGuru, absensiHariIni, redFlagDetails, pengumumanTerbaru] = await Promise.all([
    prisma.siswa.count({
      where: waliKelasIds !== null ? { kelasId: { in: waliKelasIds } } : {},
    }),
    prisma.kelas.count({
      where: waliKelasIds !== null ? { id: { in: waliKelasIds } } : {},
    }),
    prisma.guru.count(),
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

  return (
    <div className="space-y-6 sm:space-y-8 animate-in fade-in duration-500 pb-8">
      {/* Mobile-First Header Greeting */}
      <div className="bg-gradient-to-br from-blue-600 to-blue-800 rounded-3xl p-6 sm:p-8 text-white shadow-xl shadow-blue-900/20 relative overflow-hidden">
        {/* Abstract decorative shapes */}
        <div className="absolute top-0 right-0 -mr-8 -mt-8 w-40 h-40 rounded-full bg-white/10 blur-2xl"></div>
        <div className="absolute bottom-0 right-1/4 w-24 h-24 rounded-full bg-blue-400/20 blur-xl"></div>
        
        <div className="relative z-10">
          <p className="text-blue-100 font-medium mb-1 opacity-90">Selamat Datang,</p>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight mb-2">
            {username === "admin" ? "Administrator" : session?.user?.name || "Guru"}
          </h1>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-white/10 backdrop-blur-sm rounded-full text-xs font-semibold text-blue-50 border border-white/20">
            <School size={14} />
            <span>{userRole.replace(/_/g, " ")}</span>
          </div>
        </div>
      </div>

      {/* Quick Actions (Sembunyikan di Mobile karena sudah ada Bottom Navigation) */}
      <div className="hidden sm:grid sm:grid-cols-4 gap-3 sm:gap-6">
        {[
          { name: "Absensi", icon: CalendarCheck, color: "bg-blue-50 text-blue-600 dark:bg-blue-500/10 dark:text-blue-400", href: "/dashboard/absensi" },
          { name: "Jurnal", icon: FileText, color: "bg-emerald-50 text-emerald-600 dark:bg-emerald-500/10 dark:text-emerald-400", href: "/dashboard/jurnal" },
          { name: "Pelanggaran", icon: AlertTriangle, color: "bg-rose-50 text-rose-600 dark:bg-rose-500/10 dark:text-rose-400", href: "/dashboard/pelanggaran" },
          { name: "Siswa", icon: Users, color: "bg-amber-50 text-amber-600 dark:bg-amber-500/10 dark:text-amber-400", href: "/dashboard/siswa" },
        ].map((action, idx) => (
          <Link key={idx} href={action.href} className="flex flex-col items-center gap-2 group focus:outline-none">
            <div className={`w-14 h-14 sm:w-16 sm:h-16 rounded-2xl flex items-center justify-center transition-all duration-300 group-hover:scale-105 group-hover:shadow-lg group-active:scale-95 ${action.color}`}>
              <action.icon size={24} className="sm:w-7 sm:h-7" />
            </div>
            <span className="text-xs sm:text-sm font-semibold text-gray-700 dark:text-slate-300 text-center">
              {action.name}
            </span>
          </Link>
        ))}
      </div>

      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-t border-gray-100 dark:border-slate-800 pt-6">
        <div>
          <h2 className="text-lg sm:text-xl font-bold text-gray-900 dark:text-white">Ringkasan Statistik</h2>
          <p className="text-gray-500 dark:text-slate-400 text-sm mt-1">
            Data real-time & peringatan dini presensi.
          </p>
        </div>
        {isWaliKelasOnly && (
          <span className="px-3 py-1.5 bg-blue-50 dark:bg-blue-950/60 text-blue-700 dark:text-blue-300 text-xs font-semibold rounded-xl border border-blue-100 dark:border-blue-900/50">
            📌 Tampilan Mode Wali Kelas
          </span>
        )}
      </div>

      {/* Grid Statistik utama */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-gray-100 dark:border-slate-800 shadow-sm flex items-center gap-4 transition-colors">
          <div className="w-12 h-12 rounded-xl bg-blue-50 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400 flex items-center justify-center">
            <Users size={24} />
          </div>
          <div>
            <p className="text-xs font-medium text-gray-500 dark:text-slate-400">{isWaliKelasOnly ? "Siswa di Kelas Wali" : "Total Siswa"}</p>
            <h3 className="text-2xl font-bold text-gray-900 dark:text-white">{jumlahSiswa}</h3>
          </div>
        </div>

        <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-gray-100 dark:border-slate-800 shadow-sm flex items-center gap-4 transition-colors">
          <div className="w-12 h-12 rounded-xl bg-cyan-50 dark:bg-cyan-950/60 text-cyan-600 dark:text-cyan-400 flex items-center justify-center">
            <School size={24} />
          </div>
          <div>
            <p className="text-xs font-medium text-gray-500 dark:text-slate-400">{isWaliKelasOnly ? "Kelas Bina" : "Total Kelas"}</p>
            <h3 className="text-2xl font-bold text-gray-900 dark:text-white">{jumlahKelas}</h3>
          </div>
        </div>

        <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-gray-100 dark:border-slate-800 shadow-sm flex items-center gap-4 transition-colors">
          <div className="w-12 h-12 rounded-xl bg-rose-50 dark:bg-rose-950/60 text-rose-600 dark:text-rose-400 flex items-center justify-center">
            <AlertTriangle size={24} />
          </div>
          <div>
            <p className="text-xs font-medium text-gray-500 dark:text-slate-400">Siswa Absen Hari Ini</p>
            <h3 className="text-2xl font-bold text-gray-900 dark:text-white">{absensiHariIni.length}</h3>
          </div>
        </div>

        <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-gray-100 dark:border-slate-800 shadow-sm flex items-center gap-4 transition-colors">
          <div className="w-12 h-12 rounded-xl bg-amber-50 dark:bg-amber-950/60 text-amber-600 dark:text-amber-400 flex items-center justify-center">
            <ShieldAlert size={24} />
          </div>
          <div>
            <p className="text-xs font-medium text-gray-500 dark:text-slate-400">Red-Flag Peringatan BK</p>
            <h3 className="text-2xl font-bold text-rose-600 dark:text-rose-400">{redFlagList.length} Siswa</h3>
          </div>
        </div>
      </div>

      {/* WIDGET PENGUMUMAN & INFORMASI TERBARU */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-gray-100 dark:border-slate-800 shadow-sm p-6 space-y-4">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 border-b border-gray-100 dark:border-slate-800 pb-4">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-blue-600 text-white rounded-xl shadow-md shadow-blue-200 dark:shadow-none">
              <Megaphone size={20} />
            </div>
            <div>
              <h2 className="font-bold text-gray-900 dark:text-white text-base">
                Pengumuman & Informasi Terbaru Sekolah
              </h2>
              <p className="text-xs text-gray-500 dark:text-slate-400">
                Pemberitahuan resmi dan agenda kegiatan sekolah real-time.
              </p>
            </div>
          </div>

          <Link
            href="/dashboard/notifikasi"
            className="text-xs font-bold text-blue-600 dark:text-blue-400 hover:underline flex items-center gap-1"
          >
            Lihat Semua Pengumuman <ArrowRight size={14} />
          </Link>
        </div>

        {pengumumanTerbaru.length === 0 ? (
          <div className="py-8 text-center text-xs text-gray-400">
            Belum ada pengumuman terbaru yang disiarkan.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {pengumumanTerbaru.map((n) => (
              <div
                key={n.id}
                className="p-4 rounded-xl bg-slate-50/70 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-800 space-y-2 hover:border-blue-200 dark:hover:border-blue-800 transition-all"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className={`px-2.5 py-0.5 text-[11px] font-bold rounded-full ${
                    n.kategori === "PERINGATAN" ? "bg-rose-100 text-rose-700" :
                    n.kategori === "JADWAL" ? "bg-amber-100 text-amber-700" :
                    n.kategori === "INFO" ? "bg-blue-100 text-blue-700" : "bg-blue-100 text-blue-700"
                  }`}>
                    {n.kategori}
                  </span>

                  <span className="text-[11px] font-medium text-gray-400 dark:text-slate-400 flex items-center gap-1">
                    <Clock size={12} />
                    {new Date(n.createdAt).toLocaleDateString("id-ID", {
                      weekday: "short",
                      day: "numeric",
                      month: "short",
                      year: "numeric",
                      hour: "2-digit",
                      minute: "2-digit",
                    })} WIB
                  </span>
                </div>

                <h3 className="font-bold text-sm text-gray-900 dark:text-white">{n.judul}</h3>
                <p className="text-xs text-gray-600 dark:text-slate-300 line-clamp-2 leading-relaxed">
                  {n.pesan}
                </p>

                <div className="pt-1 flex items-center justify-between text-[11px]">
                  <span className="font-semibold text-gray-400 dark:text-slate-400">
                    Oleh: <span className="text-blue-600 dark:text-blue-400 font-bold">{n.senderNama || "Pihak Sekolah"}</span>
                  </span>
                  {n.link && (
                    <Link
                      href={n.link}
                      className="text-blue-600 dark:text-blue-400 font-bold hover:underline inline-flex items-center gap-0.5"
                    >
                      Tautan <ExternalLink size={11} />
                    </Link>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* WIDGET RED-FLAG PERINGATAN DINI (KUMULATIF ABSENSI) */}
      {redFlagList.length > 0 && (
        <div className="bg-gradient-to-br from-rose-50 to-orange-50 dark:from-rose-950/40 dark:to-orange-950/20 rounded-2xl border border-rose-200 dark:border-rose-900/50 p-6 shadow-sm space-y-4">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
            <div className="flex items-center gap-3">
              <div className="p-2.5 bg-rose-600 text-white rounded-xl shadow-md">
                <ShieldAlert size={22} className="animate-pulse" />
              </div>
              <div>
                <h2 className="font-bold text-rose-950 dark:text-rose-200 text-lg flex items-center gap-2">
                  Peringatan Dini Siswa Red-Flag ({redFlagList.length} Siswa)
                </h2>
                <p className="text-xs text-rose-700 dark:text-rose-300">
                  Siswa yang memerlukan perhatian khusus dari Wali Kelas & Guru BK (Alpa ≥ 3x atau Sakit/Izin ≥ 5x).
                </p>
              </div>
            </div>
          </div>

          <div className="overflow-x-auto bg-white dark:bg-slate-900 rounded-xl border border-rose-100 dark:border-rose-900/30">
            <table className="w-full text-left text-sm text-gray-600 dark:text-slate-300">
              <thead className="bg-rose-100/50 dark:bg-rose-950/60 text-rose-900 dark:text-rose-200 text-xs uppercase font-semibold">
                <tr>
                  <th className="px-5 py-3">No</th>
                  <th className="px-5 py-3">NISN</th>
                  <th className="px-5 py-3">Nama Siswa</th>
                  <th className="px-5 py-3">Kelas</th>
                  <th className="px-5 py-3 text-center">Jumlah Alpa</th>
                  <th className="px-5 py-3 text-center">Jumlah Sakit / Izin</th>
                  <th className="px-5 py-3 text-center">Tingkat Risiko</th>
                  <th className="px-5 py-3 text-center">Tindak Lanjut</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-rose-100/40 dark:divide-slate-800">
                {redFlagList.map((item, idx) => (
                  <tr key={item.siswa.id} className="hover:bg-rose-50/30 dark:hover:bg-slate-800/50 transition-colors">
                    <td className="px-5 py-3 font-medium text-gray-900 dark:text-white">{idx + 1}</td>
                    <td className="px-5 py-3">{item.siswa.nisn}</td>
                    <td className="px-5 py-3 font-bold text-gray-900 dark:text-white">{item.siswa.nama}</td>
                    <td className="px-5 py-3">
                      <span className="px-2.5 py-0.5 bg-blue-50 dark:bg-blue-950 text-blue-700 dark:text-blue-300 text-xs font-semibold rounded-lg">
                        {item.siswa.kelas?.nama || "-"}
                      </span>
                    </td>
                    <td className="px-5 py-3 text-center font-bold text-rose-600 dark:text-rose-400">
                      {item.alpa > 0 ? `${item.alpa} Hari` : "-"}
                    </td>
                    <td className="px-5 py-3 text-center font-bold text-amber-600 dark:text-amber-400">
                      {item.sakitIzin > 0 ? `${item.sakitIzin} Hari` : "-"}
                    </td>
                    <td className="px-5 py-3 text-center">
                      {item.alpa >= 3 ? (
                        <span className="px-2.5 py-1 bg-rose-100 dark:bg-rose-950 text-rose-700 dark:text-rose-300 text-xs font-bold rounded-full inline-flex items-center gap-1">
                          🔴 Kritis (Alpa Tinggi)
                        </span>
                      ) : (
                        <span className="px-2.5 py-1 bg-amber-100 dark:bg-amber-950 text-amber-700 dark:text-amber-300 text-xs font-bold rounded-full inline-flex items-center gap-1">
                          🟡 Waspada (Sakit/Izin)
                        </span>
                      )}
                    </td>
                    <td className="px-5 py-3 text-center">
                      <span className="px-3 py-1 bg-blue-600 text-white rounded-lg text-xs font-medium inline-flex items-center gap-1.5 shadow-xs">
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

      {/* Tabel Detail Siswa Absen Hari Ini */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-gray-100 dark:border-slate-800 shadow-sm overflow-hidden transition-colors">
        <div className="p-6 border-b border-gray-100 dark:border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <CalendarCheck className="text-blue-600 dark:text-blue-400" size={20} />
            <h2 className="font-bold text-gray-900 dark:text-white">Daftar Siswa Tidak Hadir Hari Ini</h2>
          </div>
          <span className="text-xs px-3 py-1 bg-gray-100 dark:bg-slate-800 text-gray-600 dark:text-slate-300 font-medium rounded-full">
            {new Date().toLocaleDateString("id-ID", { weekday: "long", day: "numeric", month: "long", year: "numeric" })}
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm text-gray-600 dark:text-slate-300">
            <thead className="bg-gray-50 dark:bg-slate-800 text-gray-700 dark:text-slate-200 text-xs uppercase font-semibold">
              <tr>
                <th className="px-6 py-4">No</th>
                <th className="px-6 py-4">NISN</th>
                <th className="px-6 py-4">Nama Siswa</th>
                <th className="px-6 py-4">Kelas</th>
                <th className="px-6 py-4">Status Absen</th>
                <th className="px-6 py-4">Keterangan</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 dark:divide-slate-800">
              {absensiHariIni.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-6 py-12 text-center text-gray-400 dark:text-slate-500">
                    <p className="font-medium text-gray-500 dark:text-slate-400">Semua Siswa Hadir Hari Ini 🎉</p>
                    <p className="text-xs mt-1">Tidak ada data ketidakhadiran (Sakit / Izin / Alpa).</p>
                  </td>
                </tr>
              ) : (
                absensiHariIni.map((item, idx) => (
                  <tr key={item.id} className="hover:bg-gray-50/50 dark:hover:bg-slate-800/50 transition-colors">
                    <td className="px-6 py-4 font-medium text-gray-900 dark:text-white">{idx + 1}</td>
                    <td className="px-6 py-4">{item.siswa.nisn}</td>
                    <td className="px-6 py-4 font-medium text-gray-900 dark:text-white">{item.siswa.nama}</td>
                    <td className="px-6 py-4">{item.siswa.kelas?.nama || "-"}</td>
                    <td className="px-6 py-4">
                      <span className={`px-2.5 py-1 text-xs font-semibold rounded-full ${
                        item.status === "SAKIT" ? "bg-amber-100 text-amber-700" :
                        item.status === "IZIN" ? "bg-blue-100 text-blue-700" : "bg-rose-100 text-rose-700"
                      }`}>
                        {item.status}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-xs text-gray-500 dark:text-slate-400">{item.keterangan || "-"}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

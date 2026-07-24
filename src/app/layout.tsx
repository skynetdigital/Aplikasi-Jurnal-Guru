import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { Providers } from "@/components/providers";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

import { prisma } from "@/lib/prisma";

export async function generateMetadata(): Promise<Metadata> {
  let logoUrl = "/favicon.ico";
  let namaSekolah = "SIMAS";
  
  try {
    const pengaturan = await prisma.pengaturanSekolah.findFirst();
    if (pengaturan?.logoUrl) {
      logoUrl = pengaturan.logoUrl.replace(/^http:\/\//i, 'https://');
    }
    if (pengaturan?.nama) namaSekolah = pengaturan.nama;
  } catch (error) {
    console.error("Gagal mengambil pengaturan untuk metadata:", error);
  }

  return {
    title: {
      default: `${namaSekolah} - Sistem Informasi Manajemen Sekolah`,
      template: `%s | ${namaSekolah}`,
    },
    description: "Sistem informasi digital untuk pengelolaan jurnal mengajar, presensi, penilaian, dan kedisiplinan siswa berbasis web.",
    keywords: ["jurnal guru", "presensi siswa", "aplikasi sekolah", "sistem informasi"],
    icons: {
      icon: logoUrl,
      apple: logoUrl,
    },
    openGraph: {
      title: `${namaSekolah} - SIMAS`,
      description: "Sistem informasi digital untuk pengelolaan jurnal mengajar, presensi, penilaian, dan kedisiplinan siswa berbasis web.",
      url: "https://simasku.vercel.app/",
      siteName: namaSekolah,
      images: [
        {
          url: logoUrl,
          width: 800,
          height: 600,
          alt: `Logo ${namaSekolah}`,
        },
      ],
      locale: "id_ID",
      type: "website",
    },
  };
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="id"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        <Providers>
          {children}
        </Providers>
      </body>
    </html>
  );
}

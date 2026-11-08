const { execSync } = require('child_process');
const fs = require('fs');
const path = require('path');

console.log("Menyiapkan dokumen HTML panduan aplikasi...");

const htmlContent = `<!DOCTYPE html>
<html lang="id">
<head>
  <meta charset="UTF-8">
  <title>Buku Panduan & Dokumentasi Fitur Aplikasi Jurnal Guru & Kesiswaan</title>
  <style>
    @import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@300;400;500;600;700;800&family=JetBrains+Mono:wght@400;600&display=swap');

    @page {
      size: A4;
      margin: 18mm 16mm 18mm 16mm;
    }

    * {
      box-sizing: border-box;
      margin: 0;
      padding: 0;
    }

    body {
      font-family: 'Plus Jakarta Sans', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
      color: #1e293b;
      background: #ffffff;
      font-size: 11pt;
      line-height: 1.6;
    }

    .page {
      page-break-after: always;
      position: relative;
      min-height: 250mm;
    }

    .no-break {
      page-break-inside: avoid;
    }

    /* Cover Page Styling */
    .cover {
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      height: 255mm;
      padding: 20mm 10mm;
      text-align: center;
      background: linear-gradient(135deg, #0f172a 0%, #1e1b4b 50%, #1e3a8a 100%);
      color: #ffffff;
      border-radius: 24px;
    }

    .cover-badge {
      display: inline-block;
      padding: 6px 16px;
      background: rgba(255, 255, 255, 0.15);
      border: 1px solid rgba(255, 255, 255, 0.25);
      border-radius: 9999px;
      font-size: 10pt;
      font-weight: 700;
      letter-spacing: 1.5px;
      text-transform: uppercase;
      color: #93c5fd;
      margin-bottom: 20px;
    }

    .cover h1 {
      font-size: 28pt;
      font-weight: 800;
      line-height: 1.2;
      margin-bottom: 12px;
      color: #ffffff;
      letter-spacing: -0.5px;
    }

    .cover-subtitle {
      font-size: 13pt;
      font-weight: 500;
      color: #cbd5e1;
      max-width: 540px;
      margin: 0 auto 30px auto;
      line-height: 1.5;
    }

    .cover-features-grid {
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      gap: 12px;
      max-width: 560px;
      margin: 0 auto 30px auto;
      text-align: left;
    }

    .cover-feat-item {
      background: rgba(255, 255, 255, 0.08);
      border: 1px solid rgba(255, 255, 255, 0.15);
      padding: 12px 14px;
      border-radius: 14px;
    }

    .cover-feat-item strong {
      display: block;
      color: #60a5fa;
      font-size: 10pt;
      margin-bottom: 3px;
    }

    .cover-feat-item span {
      font-size: 8.5pt;
      color: #94a3b8;
    }

    .cover-meta {
      border-top: 1px solid rgba(255, 255, 255, 0.15);
      padding-top: 16px;
      font-size: 9pt;
      color: #94a3b8;
      display: flex;
      justify-content: space-between;
      align-items: center;
    }

    /* Typography & Section Styles */
    h2.section-title {
      font-size: 17pt;
      font-weight: 800;
      color: #1e3a8a;
      border-bottom: 2.5px solid #2563eb;
      padding-bottom: 6px;
      margin-bottom: 14px;
      margin-top: 6px;
      display: flex;
      align-items: center;
      gap: 10px;
    }

    h3.sub-title {
      font-size: 12.5pt;
      font-weight: 700;
      color: #0f172a;
      margin-top: 14px;
      margin-bottom: 6px;
    }

    p {
      margin-bottom: 10px;
      font-size: 10pt;
      color: #334155;
      text-align: justify;
    }

    ul, ol {
      margin-left: 20px;
      margin-bottom: 12px;
      font-size: 10pt;
      color: #334155;
    }

    li {
      margin-bottom: 4px;
    }

    /* Badge & Chips */
    .badge {
      display: inline-block;
      padding: 3px 8px;
      border-radius: 6px;
      font-size: 8pt;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 0.5px;
    }
    .badge-blue { background: #dbeafe; color: #1e40af; }
    .badge-green { background: #d1fae5; color: #065f46; }
    .badge-amber { background: #fef3c7; color: #92400e; }
    .badge-rose { background: #ffe4e6; color: #9f1239; }
    .badge-purple { background: #f3e8ff; color: #6b21a8; }

    /* Tables */
    table.doc-table {
      width: 100%;
      border-collapse: collapse;
      margin: 12px 0 16px 0;
      font-size: 9pt;
      border-radius: 10px;
      overflow: hidden;
      border: 1px solid #e2e8f0;
    }

    table.doc-table th {
      background: #f1f5f9;
      color: #1e293b;
      font-weight: 700;
      text-align: left;
      padding: 8px 12px;
      border-bottom: 2px solid #cbd5e1;
      font-size: 8.5pt;
      text-transform: uppercase;
      letter-spacing: 0.5px;
    }

    table.doc-table td {
      padding: 7px 12px;
      border-bottom: 1px solid #f1f5f9;
      color: #334155;
    }

    table.doc-table tr:nth-child(even) td {
      background: #f8fafc;
    }

    /* Callouts */
    .callout {
      border-left: 4px solid #2563eb;
      background: #eff6ff;
      padding: 10px 14px;
      border-radius: 0 12px 12px 0;
      margin: 12px 0;
      font-size: 9.5pt;
    }
    .callout-success { border-color: #10b981; background: #ecfdf5; }
    .callout-warning { border-color: #f59e0b; background: #fffbeb; }
    .callout-danger { border-color: #ef4444; background: #fef2f2; }

    .callout strong {
      display: block;
      color: #0f172a;
      margin-bottom: 3px;
      font-size: 9.5pt;
    }

    /* UI Mockup Container */
    .ui-showcase {
      display: flex;
      gap: 14px;
      margin: 14px 0 18px 0;
      align-items: flex-start;
    }

    .ui-showcase-center {
      display: flex;
      justify-content: center;
      margin: 14px 0 18px 0;
    }

    /* Mobile Frame */
    .mobile-frame {
      width: 260px;
      flex-shrink: 0;
      background: #0f172a;
      border-radius: 28px;
      padding: 8px;
      box-shadow: 0 10px 25px -5px rgba(0,0,0,0.25);
      border: 3px solid #334155;
    }

    .mobile-screen {
      background: #f8fafc;
      border-radius: 20px;
      overflow: hidden;
      font-size: 7.5pt;
      color: #1e293b;
    }

    .mobile-header {
      background: #2563eb;
      color: white;
      padding: 8px 10px;
      display: flex;
      justify-content: space-between;
      align-items: center;
      font-weight: 700;
    }

    .mobile-body {
      padding: 8px;
      display: flex;
      flex-direction: column;
      gap: 6px;
    }

    .mobile-card {
      background: white;
      border: 1px solid #e2e8f0;
      border-radius: 10px;
      padding: 6px 8px;
      box-shadow: 0 1px 3px rgba(0,0,0,0.05);
    }

    .pill-group {
      display: flex;
      gap: 3px;
      margin-top: 4px;
    }

    .pill-btn {
      flex: 1;
      text-align: center;
      padding: 3px 0;
      border-radius: 6px;
      font-weight: 700;
      font-size: 6.5pt;
      border: 1px solid #e2e8f0;
      background: #f8fafc;
      color: #64748b;
    }

    .pill-btn.active {
      background: #2563eb;
      color: white;
      border-color: #2563eb;
    }

    .pill-btn.active-green { background: #10b981; color: white; border-color: #10b981; }
    .pill-btn.active-amber { background: #f59e0b; color: white; border-color: #f59e0b; }
    .pill-btn.active-rose { background: #ef4444; color: white; border-color: #ef4444; }

    /* Desktop Window Frame */
    .desktop-frame {
      flex: 1;
      background: #ffffff;
      border: 1px solid #cbd5e1;
      border-radius: 12px;
      overflow: hidden;
      box-shadow: 0 4px 15px -3px rgba(0,0,0,0.08);
      font-size: 8pt;
    }

    .desktop-toolbar {
      background: #f1f5f9;
      border-bottom: 1px solid #e2e8f0;
      padding: 6px 10px;
      display: flex;
      align-items: center;
      gap: 8px;
    }

    .window-dots {
      display: flex;
      gap: 4px;
    }

    .dot { width: 7px; height: 7px; border-radius: 50%; }
    .dot-red { background: #ef4444; }
    .dot-yellow { background: #f59e0b; }
    .dot-green { background: #10b981; }

    .window-address {
      background: white;
      border: 1px solid #cbd5e1;
      border-radius: 6px;
      padding: 2px 8px;
      font-size: 7pt;
      color: #64748b;
      flex: 1;
      font-family: 'JetBrains Mono', monospace;
    }

    .desktop-body {
      padding: 10px;
      background: #f8fafc;
    }

    .desktop-table-preview {
      width: 100%;
      border-collapse: collapse;
      background: white;
      border-radius: 6px;
      overflow: hidden;
      font-size: 7.5pt;
    }
    .desktop-table-preview th {
      background: #f1f5f9;
      padding: 5px 8px;
      font-weight: 700;
      text-align: left;
      border-bottom: 1px solid #e2e8f0;
    }
    .desktop-table-preview td {
      padding: 5px 8px;
      border-bottom: 1px solid #f8fafc;
    }

    .ui-caption {
      font-size: 8pt;
      color: #64748b;
      margin-top: 4px;
      font-style: italic;
      text-align: center;
    }

    /* Footer */
    .page-footer {
      position: absolute;
      bottom: 2mm;
      left: 0;
      right: 0;
      display: flex;
      justify-content: space-between;
      font-size: 7.5pt;
      color: #94a3b8;
      border-top: 1px solid #e2e8f0;
      padding-top: 4px;
    }
  </style>
</head>
<body>

  <!-- HALAMAN 1: COVER -->
  <div class="page">
    <div class="cover">
      <div>
        <div class="cover-badge">BUKU PANDUAN RESMI & SPESIFIKASI TEKNIS</div>
        <h1>APLIKASI JURNAL GURU & KESISWAAN</h1>
        <div class="cover-subtitle">
          Sistem Informasi Sekolah Terpadu untuk Pengelolaan KBM Harian, Presensi Siswa, Rekap Nilai, Bimbingan Konseling, Kedisiplinan, dan Ekstrakurikuler Berbasis <strong>Mobile-First Material Design 3</strong>
        </div>

        <div class="cover-features-grid">
          <div class="cover-feat-item">
            <strong>📅 Presensi & KBM</strong>
            <span>Absensi per jam pelajaran dengan proteksi bentrok jadwal atomik.</span>
          </div>
          <div class="cover-feat-item">
            <strong>📊 Nilai & Rapor</strong>
            <span>Input skor 0-100 touch-friendly, template Excel & rekap instan.</span>
          </div>
          <div class="cover-feat-item">
            <strong>🤝 Bimbingan Konseling</strong>
            <span>Peta siswa red-flag, jurnal BK & surat panggilan ortu berkop resmi.</span>
          </div>
          <div class="cover-feat-item">
            <strong>⚖️ Tata Tertib Siswa</strong>
            <span>Akumulasi poin pelanggaran, sanksi bertingkat & penerbitan SP.</span>
          </div>
          <div class="cover-feat-item">
            <strong>📜 Buku Dispensasi</strong>
            <span>Penerbitan dispensasi lomba/kegiatan berkop resmi & verifikasi piket.</span>
          </div>
          <div class="cover-feat-item">
            <strong>🛡️ Role-Based Access</strong>
            <span>12 Peran dengan matriks hak akses modular granular & proteksi akun.</span>
          </div>
        </div>
      </div>

      <div class="cover-meta">
        <div><strong>Teknologi:</strong> Next.js 16 App Router • Prisma ORM • PostgreSQL • Tailwind CSS v4 • NextAuth</div>
        <div><strong>Versi Dokumen:</strong> 2.0 (Edisi Standar Industri) • ${new Date().toLocaleDateString('id-ID', { month: 'long', year: 'numeric' })}</div>
      </div>
    </div>
  </div>

  <!-- HALAMAN 2: DAFTAR ISI & ARSITEKTUR SISTEM -->
  <div class="page">
    <h2 class="section-title">📌 Pendahuluan & Arsitektur Sistem</h2>
    <p>
      Aplikasi Jurnal Guru dan Kesiswaan dirancang secara khusus untuk memodernisasi tata kelola administrasi akademik dan kesiswaan di lingkungan sekolah jenjang SMA/SMK/MA. Aplikasi dibangun dengan fondasi <strong>True Mobile-First</strong>, memastikan para guru dan staf dapat mencatat presensi, mengisi jurnal mengajar, dan memasukkan nilai secara nyaman langsung dari genggaman ponsel pintar (smartphone) di dalam ruang kelas tanpa hambatan tampilan.
    </p>

    <h3 class="sub-title">1. Tumpukan Teknologi (Technology Stack)</h3>
    <table class="doc-table">
      <thead>
        <tr>
          <th>Komponen</th>
          <th>Teknologi / Library</th>
          <th>Fungsi Utama & Standar Kualitas</th>
        </tr>
      </thead>
      <tbody>
        <tr>
          <td><strong>Framework Inti</strong></td>
          <td>Next.js 16 (App Router & Turbopack)</td>
          <td>Server-Side Rendering (SSR) & Server Actions untuk performa ultra-cepat dan aman.</td>
        </tr>
        <tr>
          <td><strong>Database & ORM</strong></td>
          <td>PostgreSQL + Prisma ORM v6</td>
          <td>Relasi data terstruktur dengan integritas transaksi ACID, *foreign key cascade*, dan *indexing*.</td>
        </tr>
        <tr>
          <td><strong>Otentikasi & Sesi</strong></td>
          <td>NextAuth.js (JWT Strategy) + Bcrypt</td>
          <td>Sesi terenkripsi, proteksi CSRF otomatis, dan kebijakan ganti password login pertama kali.</td>
        </tr>
        <tr>
          <td><strong>Desain Antarmuka</strong></td>
          <td>Tailwind CSS v4 + Material Design 3</td>
          <td>Pola *Dual-View* (Kartu Sentuh Ergonomis di HP dan Tabel Lengkap di Desktop/Laptop).</td>
        </tr>
        <tr>
          <td><strong>Ekspor & Cetak</strong></td>
          <td>jsPDF, AutoTable, SheetJS (XLSX)</td>
          <td>Penerbitan surat resmi berkop sekolah, ekspor Excel otomatis, dan cetak PDF siap arsip.</td>
        </tr>
      </tbody>
    </table>

    <h3 class="sub-title">2. Matriks 12 Peran Pengguna (Role-Based Access Control)</h3>
    <p>
      Aplikasi memiliki sistem perizinan modular yang fleksibel. Setiap pengguna hanya dapat mengakses fitur yang menjadi wewenang jabatannya:
    </p>
    <table class="doc-table">
      <thead>
        <tr>
          <th>Role Pengguna</th>
          <th>Kewenangan Utama</th>
          <th>Akses Modul</th>
        </tr>
      </thead>
      <tbody>
        <tr>
          <td><span class="badge badge-purple">ADMIN</span></td>
          <td>Administrator Utama Sekolah</td>
          <td>Akses penuh (Full Access), Pengaturan Sekolah, Master Data, Manajemen Hak Akses.</td>
        </tr>
        <tr>
          <td><span class="badge badge-blue">KEPALA_SEKOLAH</span></td>
          <td>Pimpinan / Kepala Sekolah</td>
          <td>Monitoring menyeluruh, persetujuan surat resmi, laporan rekapitulasi sekolah.</td>
        </tr>
        <tr>
          <td><span class="badge badge-blue">WAKA_KURIKULUM</span></td>
          <td>Wakil Kepala Bidang Kurikulum</td>
          <td>Kelola jadwal KBM, master mapel, master kelas, pantau jurnal mengajar guru.</td>
        </tr>
        <tr>
          <td><span class="badge badge-amber">WAKA_KESISWAAN</span></td>
          <td>Wakil Kepala Bidang Kesiswaan</td>
          <td>Dispensasi siswa, rekap kedisiplinan kelas, monitoring pelanggaran & poin siswa.</td>
        </tr>
        <tr>
          <td><span class="badge badge-green">GURU_BK</span></td>
          <td>Guru Bimbingan Konseling</td>
          <td>Jurnal konseling kasus, peta siswa red-flag, penerbitan surat panggilan ortu & SP.</td>
        </tr>
        <tr>
          <td><span class="badge badge-amber">GURU_PIKET</span></td>
          <td>Guru Piket Harian</td>
          <td>Penerbitan surat izin dispensasi masuk/keluar sekolah, kontrol absensi harian.</td>
        </tr>
        <tr>
          <td><span class="badge badge-blue">WALI_KELAS</span></td>
          <td>Wali Kelas</td>
          <td>Rekapitulasi absensi kelas binaan, buku nilai, pantauan pelanggaran siswa kelasnya.</td>
        </tr>
        <tr>
          <td><span class="badge badge-green">GURU_MAPEL</span></td>
          <td>Guru Mata Pelajaran</td>
          <td>Presensi per jam KBM, pengisian jurnal KBM harian, input nilai siswa yang diampu.</td>
        </tr>
        <tr>
          <td><span class="badge badge-amber">PEMBINA_EKSTRA</span></td>
          <td>Pembina Ekstrakurikuler</td>
          <td>Pengelolaan anggota ekskul dan penginputan nilai predikat ekstrakurikuler.</td>
        </tr>
      </tbody>
    </table>

    <div class="page-footer">
      <span>Buku Panduan Aplikasi Jurnal Guru & Kesiswaan</span>
      <span>Halaman 2</span>
    </div>
  </div>

  <!-- HALAMAN 3: MODUL LOGIN & DASHBOARD -->
  <div class="page">
    <h2 class="section-title">🔐 Bab 1: Otentikasi, Login, & Dashboard</h2>
    
    <div class="ui-showcase">
      <!-- Mockup Mobile: Login & Ubah Password -->
      <div class="mobile-frame">
        <div class="mobile-screen">
          <div class="mobile-header" style="background:#1e3a8a;">
            <span>Portal Masuk Guru</span>
            <span>🔒</span>
          </div>
          <div class="mobile-body" style="padding:14px 10px;">
            <div style="text-align:center; margin-bottom:8px;">
              <div style="width:36px; height:36px; background:#dbeafe; border-radius:50%; margin:0 auto 4px auto; display:flex; align-items:center; justify-content:center; font-size:16px;">🏫</div>
              <strong style="font-size:8pt; display:block;">SMA Negeri 1 Indonesia</strong>
              <span style="font-size:6.5pt; color:#64748b;">Silakan masukkan akun Anda</span>
            </div>
            <div style="background:#f1f5f9; padding:5px 8px; border-radius:8px; border:1px solid #cbd5e1;">
              <span style="font-size:6pt; color:#64748b; display:block;">NIP / Username</span>
              <span style="font-size:7pt; font-weight:600;">198203152008011002</span>
            </div>
            <div style="background:#f1f5f9; padding:5px 8px; border-radius:8px; border:1px solid #cbd5e1;">
              <span style="font-size:6pt; color:#64748b; display:block;">Kata Sandi</span>
              <span style="font-size:7pt; font-weight:600;">••••••••</span>
            </div>
            <div style="background:#2563eb; color:white; text-align:center; padding:6px; border-radius:8px; font-weight:700; margin-top:4px;">
              Masuk ke Aplikasi
            </div>
            <div style="background:#eff6ff; border:1px solid #bfdbfe; padding:6px; border-radius:8px; margin-top:6px; font-size:6.5pt; color:#1e40af;">
              ℹ️ <strong>Login Perdana:</strong> Wajib mengganti password default (123456) demi keamanan data.
            </div>
          </div>
        </div>
        <div class="ui-caption">UI Mobile: Layar Login & Proteksi Keamanan</div>
      </div>

      <!-- Deskripsi Fungsi Login -->
      <div style="flex:1;">
        <h3 class="sub-title">1. Keamanan Login & Perlindungan Akun</h3>
        <p>
          Aplikasi menggunakan sistem keamanan ganda untuk menjamin integritas data guru dan sekolah:
        </p>
        <ul>
          <li><strong>Autentikasi Terenkripsi:</strong> Password disimpan menggunakan algoritma hashing standar militer <em>Bcrypt</em> dengan salt rounds 10.</li>
          <li><strong>Wajib Ganti Password (mustChangePassword):</strong> Guru baru yang dibuatkan akun oleh Admin atau diimpor massal memiliki status wajib ganti password. Middleware otomatis mengarahkan ke halaman <code>/dashboard/ubah-password</code> dan memblokir akses dashboard hingga password baru ditetapkan minimal 6 karakter.</li>
          <li><strong>Proteksi Session Hijacking:</strong> Token sesi JWT diproteksi dengan flag <em>HttpOnly</em> dan *SameSite* untuk mencegah pencurian token oleh skrip berbahaya.</li>
        </ul>

        <h3 class="sub-title">2. Dashboard Utama & Indikator Sekolah</h3>
        <p>
          Setelah berhasil login, pengguna disambut oleh ringkasan eksekutif:
        </p>
        <ul>
          <li><strong>Indikator Waktu Nyata & Status Zona:</strong> Menampilkan waktu live sekolah beserta zona waktu aktif (WIB / WITA / WIT).</li>
          <li><strong>Lonceng Notifikasi Cerdas:</strong> Memberitahukan pengumuman dinas, rapat dewan guru, serta peringatan absensi/siswa red-flag dengan tanda baca otomatis.</li>
          <li><strong>Mode Gelap / Terang (Dark Mode Toggle):</strong> Mendukung kenyamanan mata saat mengajar di malam hari atau di bawah terik sinar matahari.</li>
        </ul>
      </div>
    </div>

    <!-- Mockup Desktop Dashboard -->
    <div class="desktop-frame no-break">
      <div class="desktop-toolbar">
        <div class="window-dots"><div class="dot dot-red"></div><div class="dot dot-yellow"></div><div class="dot dot-green"></div></div>
        <div class="window-address">https://jurnalguru.sch.id/dashboard</div>
      </div>
      <div class="desktop-body">
        <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:10px;">
          <div>
            <strong style="font-size:10pt; color:#0f172a;">Selamat Datang, Budi Santoso, M.Pd.</strong>
            <span style="font-size:7.5pt; color:#64748b; display:block;">Role: Guru Mata Pelajaran • NIP: 198203152008011002</span>
          </div>
          <div style="display:flex; gap:6px;">
            <span class="badge badge-green">TA 2026/2027 (Genap)</span>
            <span class="badge badge-blue">WIB (GMT+7)</span>
          </div>
        </div>

        <div style="display:grid; grid-template-columns:repeat(4, 1fr); gap:8px;">
          <div style="background:white; padding:8px; border-radius:8px; border:1px solid #e2e8f0;">
            <span style="font-size:7pt; color:#64748b;">Total Siswa Aktif</span>
            <strong style="font-size:12pt; display:block; color:#1e3a8a;">1.042</strong>
          </div>
          <div style="background:white; padding:8px; border-radius:8px; border:1px solid #e2e8f0;">
            <span style="font-size:7pt; color:#64748b;">Kehadiran Hari Ini</span>
            <strong style="font-size:12pt; display:block; color:#059669;">97.4%</strong>
          </div>
          <div style="background:white; padding:8px; border-radius:8px; border:1px solid #e2e8f0;">
            <span style="font-size:7pt; color:#64748b;">Jurnal Terisi</span>
            <strong style="font-size:12pt; display:block; color:#2563eb;">28 Sesi</strong>
          </div>
          <div style="background:white; padding:8px; border-radius:8px; border:1px solid #e2e8f0;">
            <span style="font-size:7pt; color:#64748b;">Perlu Tindak Lanjut BK</span>
            <strong style="font-size:12pt; display:block; color:#dc2626;">3 Kasus</strong>
          </div>
        </div>
      </div>
    </div>
    <div class="ui-caption">UI Desktop: Tampilan Beranda Dashboard Sekolah Terpadu</div>

    <div class="page-footer">
      <span>Buku Panduan Aplikasi Jurnal Guru & Kesiswaan</span>
      <span>Halaman 3</span>
    </div>
  </div>

  <!-- HALAMAN 4: MODUL PRESENSI SISWA -->
  <div class="page">
    <h2 class="section-title">📋 Bab 2: Modul Presensi / Absensi Siswa Harian</h2>
    <p>
      Modul Presensi Siswa adalah fitur paling krusial yang digunakan setiap jam pembelajaran. Antarmuka dirancang dengan standar <strong>Material Design 3 Mobile-First</strong>, memungkinkan guru mengisi kehadiran 36 siswa per kelas hanya dalam waktu kurang dari 60 detik tanpa perlu memperbesar (zoom) layar HP.
    </p>

    <div class="ui-showcase">
      <!-- Mockup Mobile Absensi -->
      <div class="mobile-frame">
        <div class="mobile-screen">
          <div class="mobile-header">
            <span>Presensi: X IPA 1</span>
            <span>Jam 1-2</span>
          </div>
          <div class="mobile-body">
            <!-- Card Siswa 1 -->
            <div class="mobile-card">
              <div style="display:flex; justify-content:space-between; align-items:center;">
                <div>
                  <strong style="font-size:7.5pt;">#1 Ahmad Faiz Pratama</strong>
                  <span style="font-size:6.5pt; color:#64748b; display:block;">NISN: 0081234567</span>
                </div>
                <span class="badge badge-green" style="font-size:6.5pt;">HADIR</span>
              </div>
              <div class="pill-group">
                <div class="pill-btn active-green">HADIR</div>
                <div class="pill-btn">SAKIT</div>
                <div class="pill-btn">IZIN</div>
                <div class="pill-btn">ALPA</div>
              </div>
            </div>

            <!-- Card Siswa 2 -->
            <div class="mobile-card">
              <div style="display:flex; justify-content:space-between; align-items:center;">
                <div>
                  <strong style="font-size:7.5pt;">#2 Annisa Rahmawati</strong>
                  <span style="font-size:6.5pt; color:#64748b; display:block;">NISN: 0081234568</span>
                </div>
                <span class="badge badge-amber" style="font-size:6.5pt;">SAKIT</span>
              </div>
              <div class="pill-group">
                <div class="pill-btn">HADIR</div>
                <div class="pill-btn active-amber">SAKIT</div>
                <div class="pill-btn">IZIN</div>
                <div class="pill-btn">ALPA</div>
              </div>
              <div style="margin-top:3px; background:#f8fafc; border:1px solid #e2e8f0; padding:2px 4px; border-radius:4px; font-size:6pt; color:#64748b;">
                Catatan: Surat dokter terlampir
              </div>
            </div>

            <!-- Card Siswa 3 -->
            <div class="mobile-card">
              <div style="display:flex; justify-content:space-between; align-items:center;">
                <div>
                  <strong style="font-size:7.5pt;">#3 Bagas Dewantara</strong>
                  <span style="font-size:6.5pt; color:#64748b; display:block;">NISN: 0081234569</span>
                </div>
                <span class="badge badge-rose" style="font-size:6.5pt;">ALPA</span>
              </div>
              <div class="pill-group">
                <div class="pill-btn">HADIR</div>
                <div class="pill-btn">SAKIT</div>
                <div class="pill-btn">IZIN</div>
                <div class="pill-btn active-rose">ALPA</div>
              </div>
            </div>

            <div style="background:#2563eb; color:white; text-align:center; padding:7px; border-radius:10px; font-weight:700; font-size:7.5pt; margin-top:4px;">
              💾 Simpan Absensi Kelas
            </div>
          </div>
        </div>
        <div class="ui-caption">UI Mobile: Kartu Siswa M3 Touch-Friendly</div>
      </div>

      <!-- Panduan Modul Presensi -->
      <div style="flex:1;">
        <h3 class="sub-title">1. Keunggulan & Fitur Presensi</h3>
        <ul>
          <li><strong>Pilihan Status Cepat (4 Pill Buttons):</strong> Tombol berukuran empuk (minimal 44px tinggi sentuh) memudahkan pergantian status kehadiran (Hadir, Sakit, Izin, Alpa) dengan sekali ketukan jari.</li>
          <li><strong>Catatan Keterangan Khusus:</strong> Memungkinkan guru menyematkan alasan tidak hadir (contoh: surat dokter, izin kejuaraan, atau tanpa keterangan).</li>
          <li><strong>Pencegahan Bentrok Jam (Atomic Anti-Conflict):</strong> Dilengkapi algoritma validasi transaksi database. Jika terdapat guru lain yang sudah mengisi absensi di kelas dan rentang jam pelajaran yang sama, sistem langsung mendeteksi bentrok dan menolak penyimpanan duplikat.</li>
        </ul>

        <h3 class="sub-title">2. Rekapitulasi Presensi & Ekspor</h3>
        <p>
          Wali kelas dan Waka Kurikulum dapat melihat rekapitulasi persentase kehadiran per siswa, per kelas, maupun per mata pelajaran dalam rentang mingguan, bulanan, atau satu semester penuh. Rekapitulasi dapat langsung dicetak (*Print PDF*) atau diekspor ke Microsoft Excel (*.xlsx*).
        </p>

        <div class="callout callout-success">
          <strong>💡 Tips Kecepatan Mengajar:</strong>
          Status seluruh siswa secara otomatis diawali dengan <em>HADIR</em>. Guru cukup menekan tombol <em>SAKIT / IZIN / ALPA</em> pada siswa yang tidak hadir saja, lalu langsung menekan tombol <em>Simpan</em>.
        </div>
      </div>
    </div>

    <div class="page-footer">
      <span>Buku Panduan Aplikasi Jurnal Guru & Kesiswaan</span>
      <span>Halaman 4</span>
    </div>
  </div>

  <!-- HALAMAN 5: JURNAL MENGAJAR & INPUT NILAI -->
  <div class="page">
    <h2 class="section-title">📖 Bab 3: Jurnal Mengajar & Input Nilai Siswa</h2>

    <h3 class="sub-title">1. Jurnal Mengajar Guru (KBM Harian)</h3>
    <p>
      Jurnal mengajar mencatat bukti fisik proses belajar mengajar yang sah. Setiap sesi mencatat tanggal, kelas, mata pelajaran, materi pokok yang diajarkan, catatan khusus kelas, serta status pembelajaran (Tatap Muka, Daring, Penugasan Mandiri, atau Praktikum Laboratorium).
    </p>

    <!-- Desktop Mockup Jurnal Mengajar -->
    <div class="desktop-frame no-break" style="margin-bottom:14px;">
      <div class="desktop-toolbar">
        <div class="window-dots"><div class="dot dot-red"></div><div class="dot dot-yellow"></div><div class="dot dot-green"></div></div>
        <div class="window-address">https://jurnalguru.sch.id/dashboard/jurnal</div>
      </div>
      <div class="desktop-body">
        <table class="desktop-table-preview">
          <thead>
            <tr>
              <th>Hari/Tanggal</th>
              <th>Jam</th>
              <th>Kelas & Mapel</th>
              <th>Materi Pembelajaran</th>
              <th>Siswa Tidak Hadir</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>Senin, 02 Feb 2026</td>
              <td>07:00 - 08:30</td>
              <td><strong>X IPA 1</strong> • Matematika Wajib</td>
              <td>Trigonometri: Sudut Istimewa Kuadran I - IV</td>
              <td><span class="badge badge-amber">Annisa (S)</span> <span class="badge badge-rose">Bagas (A)</span></td>
              <td><span class="badge badge-green">Tatap Muka</span></td>
            </tr>
            <tr>
              <td>Senin, 02 Feb 2026</td>
              <td>08:30 - 10:00</td>
              <td><strong>X IPA 2</strong> • Matematika Wajib</td>
              <td>Latihan Mandiri & Pembahasan Soal Penilaian Harian</td>
              <td><span style="color:#059669; font-weight:600;">Nihil (Hadir Semua)</span></td>
              <td><span class="badge badge-blue">Tugas Terstruktur</span></td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
    <div class="ui-caption">UI Desktop: Rekapitulasi Riwayat Jurnal Mengajar Guru</div>

    <h3 class="sub-title">2. Modul Pengelolaan Nilai Siswa</h3>
    <p>
      Modul Penilaian mendukung penilaian harian (tugas, kuis, ulangan), Ujian Tengah Semester (PTS), Ujian Akhir Semester (PAS), serta kategori nilai fleksibel (Custom).
    </p>

    <div class="ui-showcase">
      <!-- Mockup Mobile Input Nilai -->
      <div class="mobile-frame">
        <div class="mobile-screen">
          <div class="mobile-header">
            <span>Input Nilai: MTK (X IPA 1)</span>
            <span>UTS</span>
          </div>
          <div class="mobile-body">
            <div class="mobile-card">
              <div style="display:flex; justify-content:space-between; align-items:center;">
                <div>
                  <strong style="font-size:7.5pt;">Ahmad Faiz Pratama</strong>
                  <span style="font-size:6.5pt; color:#64748b; display:block;">NISN: 0081234567</span>
                </div>
                <div style="background:#eff6ff; border:2px solid #2563eb; border-radius:8px; padding:3px 8px; font-weight:800; font-size:9pt; color:#1e40af;">
                  88
                </div>
              </div>
            </div>
            <div class="mobile-card">
              <div style="display:flex; justify-content:space-between; align-items:center;">
                <div>
                  <strong style="font-size:7.5pt;">Annisa Rahmawati</strong>
                  <span style="font-size:6.5pt; color:#64748b; display:block;">NISN: 0081234568</span>
                </div>
                <div style="background:#eff6ff; border:2px solid #2563eb; border-radius:8px; padding:3px 8px; font-weight:800; font-size:9pt; color:#1e40af;">
                  94
                </div>
              </div>
            </div>
            <div class="mobile-card">
              <div style="display:flex; justify-content:space-between; align-items:center;">
                <div>
                  <strong style="font-size:7.5pt;">Bagas Dewantara</strong>
                  <span style="font-size:6.5pt; color:#64748b; display:block;">NISN: 0081234569</span>
                </div>
                <div style="background:#fff1f2; border:2px solid #e11d48; border-radius:8px; padding:3px 8px; font-weight:800; font-size:9pt; color:#be123c;">
                  65
                </div>
              </div>
            </div>
            <div style="background:#2563eb; color:white; text-align:center; padding:7px; border-radius:10px; font-weight:700; font-size:7.5pt; margin-top:4px;">
              Simpan Semua Nilai (UTS)
            </div>
          </div>
        </div>
        <div class="ui-caption">UI Mobile: Input Nilai Cepat</div>
      </div>

      <!-- Deskripsi Fitur Nilai -->
      <div style="flex:1;">
        <h4 style="font-weight:700; font-size:10.5pt; color:#0f172a; margin-bottom:4px;">Fitur & Proteksi Integritas Nilai:</h4>
        <ul>
          <li><strong>Kotak Input Nilai Besar:</strong> Dioptimalkan untuk keypad angka ponsel pintar sehingga guru dapat mengetik nilai secara akurat tanpa salah ketik.</li>
          <li><strong>Validasi Skor Otomatis (0 - 100):</strong> Sistem menolak skor bernilai negatif, huruf, nilai di atas 100, atau bernilai kosong untuk mencegah galat rata-rata rapor.</li>
          <li><strong>Impor Excel Tanpa Salah Mapel:</strong> Guru dapat mengunduh format template resmi Excel, mengisi skor di laptop, dan mengunggahnya. Sistem otomatis memetakan nama siswa dan menolak baris jika nama mapel tidak valid.</li>
        </ul>
      </div>
    </div>

    <div class="page-footer">
      <span>Buku Panduan Aplikasi Jurnal Guru & Kesiswaan</span>
      <span>Halaman 5</span>
    </div>
  </div>

  <!-- HALAMAN 6: KESISWAAN, DISPENSASI, & BK -->
  <div class="page">
    <h2 class="section-title">🤝 Bab 4: Kesiswaan, Dispensasi, & Bimbingan Konseling</h2>

    <div class="ui-showcase">
      <!-- Mockup Mobile Buku Dispensasi -->
      <div class="mobile-frame">
        <div class="mobile-screen">
          <div class="mobile-header" style="background:#059669;">
            <span>Kesiswaan & Dispensasi</span>
            <span>📜</span>
          </div>
          <div class="mobile-body">
            <div class="mobile-card">
              <div style="display:flex; justify-content:space-between; align-items:center;">
                <span class="badge badge-green" style="font-size:6pt;">DISP/2026/014</span>
                <span style="font-size:6.5pt; color:#64748b;">02 - 04 Feb 2026</span>
              </div>
              <strong style="font-size:7.5pt; display:block; margin-top:2px;">Kejuaraan O2SN Renang Provinsi</strong>
              <span style="font-size:6.5pt; color:#64748b;">Penyelenggara: Dispora Jawa Barat</span>
              <div style="margin-top:4px; font-size:6.5pt; background:#f8fafc; padding:3px 5px; border-radius:4px;">
                👥 3 Siswa Terlibat (X IPA 1, XI IPA 3)
              </div>
              <div style="display:flex; gap:4px; margin-top:5px;">
                <span class="badge badge-blue" style="font-size:6pt; cursor:pointer;">🖨️ Cetak Surat</span>
                <span class="badge badge-amber" style="font-size:6pt; cursor:pointer;">✏️ Edit</span>
              </div>
            </div>

            <div class="mobile-card">
              <div style="display:flex; justify-content:space-between; align-items:center;">
                <span class="badge badge-purple" style="font-size:6pt;">DISP/2026/015</span>
                <span style="font-size:6.5pt; color:#64748b;">05 Feb 2026</span>
              </div>
              <strong style="font-size:7.5pt; display:block; margin-top:2px;">Lomba LBB Paskibra Kota</strong>
              <span style="font-size:6.5pt; color:#64748b;">Penyelenggara: PPI Kota Bandung</span>
              <div style="margin-top:4px; font-size:6.5pt; background:#f8fafc; padding:3px 5px; border-radius:4px;">
                👥 16 Siswa Pasukan Inti
              </div>
              <div style="display:flex; gap:4px; margin-top:5px;">
                <span class="badge badge-blue" style="font-size:6pt; cursor:pointer;">🖨️ Cetak Surat</span>
              </div>
            </div>

            <div style="background:#059669; color:white; text-align:center; padding:7px; border-radius:10px; font-weight:700; font-size:7.5pt;">
              + Terbitkan Surat Dispensasi
            </div>
          </div>
        </div>
        <div class="ui-caption">UI Mobile: Buku Surat Dispensasi Kesiswaan</div>
      </div>

      <!-- Panduan Kesiswaan & Dispensasi -->
      <div style="flex:1;">
        <h3 class="sub-title">1. Buku Dispensasi Kesiswaan</h3>
        <p>
          Dispensasi resmi dikeluarkan bagi siswa yang mewakili sekolah dalam kompetisi sains, olahraga, seni, atau kegiatan organisasi:
        </p>
        <ul>
          <li><strong>Nomor Surat Unik & Otomatis:</strong> Mencegah nomor surat ganda dan memudahkan pengarsipan tata usaha.</li>
          <li><strong>Penyetuju Resmi:</strong> Menyertakan NIP/Nama Wakil Kepala Sekolah Bidang Kesiswaan atau Guru Piket yang bertugas.</li>
          <li><strong>Format Cetak PDF Berkop Sekolah:</strong> Dilengkapi logo sekolah resmi, konsideran pembuka, daftar nama dan NISN siswa, serta kolom tanda tangan basah.</li>
        </ul>

        <h3 class="sub-title">2. Bimbingan Konseling (BK) & Peta Red-Flag</h3>
        <p>
          Modul BK dirancang untuk pencegahan dini terhadap risiko putus sekolah dan masalah perilaku:
        </p>
        <ul>
          <li><strong>Peta Siswa Red-Flag:</strong> Sistem otomatis mendeteksi siswa yang memiliki akumulasi Alpa $\ge 3$ hari atau Izin/Sakit berkepanjangan untuk segera ditindaklanjuti.</li>
          <li><strong>Jurnal Konseling Kasus:</strong> Mencatat masalah konseling (Presensi, Masalah Belajar, Sosial, Karir) dan rekomendasi solusi tindak lanjut.</li>
          <li><strong>Panggilan Orang Tua:</strong> Cetak surat resmi berkop sekolah untuk mengundang wali murid hadir ke ruang BK.</li>
        </ul>
      </div>
    </div>

    <!-- Mockup Peta Siswa Red-Flag BK -->
    <div class="desktop-frame no-break">
      <div class="desktop-toolbar">
        <div class="window-dots"><div class="dot dot-red"></div><div class="dot dot-yellow"></div><div class="dot dot-green"></div></div>
        <div class="window-address">https://jurnalguru.sch.id/dashboard/bk/red-flag</div>
      </div>
      <div class="desktop-body">
        <strong style="font-size:9pt; color:#991b1b; display:block; margin-bottom:6px;">⚠️ Peta Siswa Berisiko Tinggi (Red-Flag Presensi & Kedisiplinan)</strong>
        <table class="desktop-table-preview">
          <thead>
            <tr>
              <th>Nama Siswa & NISN</th>
              <th>Kelas</th>
              <th>Akumulasi Alpa</th>
              <th>Sakit / Izin</th>
              <th>Status Tindakan</th>
              <th>Aksi Penanganan</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td><strong>Bagas Dewantara</strong> (0081234569)</td>
              <td>X IPA 1</td>
              <td><span class="badge badge-rose">5 Hari Alpa</span></td>
              <td>2 Hari</td>
              <td><span class="badge badge-amber">Perlu Panggilan Ortu</span></td>
              <td><span class="badge badge-blue">Terbitkan Surat Panggilan Ortu</span></td>
            </tr>
            <tr>
              <td><strong>Rian Hidayat</strong> (0081234575)</td>
              <td>XI IPS 2</td>
              <td><span class="badge badge-rose">4 Hari Alpa</span></td>
              <td>1 Hari</td>
              <td><span class="badge badge-purple">Tahap Pembinaan Guru BK</span></td>
              <td><span class="badge badge-green">Lihat Riwayat Kasus</span></td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
    <div class="ui-caption">UI Desktop: Peta Pantauan Siswa Berisiko Tinggi Modul BK</div>

    <div class="page-footer">
      <span>Buku Panduan Aplikasi Jurnal Guru & Kesiswaan</span>
      <span>Halaman 6</span>
    </div>
  </div>

  <!-- HALAMAN 7: PELANGGARAN & EKSTRAKURIKULER -->
  <div class="page">
    <h2 class="section-title">⚖️ Bab 5: Tata Tertib Pelanggaran & Ekstrakurikuler</h2>

    <h3 class="sub-title">1. Modul Catatan Pelanggaran Siswa</h3>
    <p>
      Penegakan tata tertib sekolah menggunakan sistem poin pelanggaran kumulatif. Guru piket, wali kelas, atau tim tatib dapat melaporkan pelanggaran siswa secara real-time.
    </p>

    <div class="ui-showcase">
      <!-- Mockup Mobile Pelanggaran -->
      <div class="mobile-frame">
        <div class="mobile-screen">
          <div class="mobile-header" style="background:#be123c;">
            <span>Tata Tertib Siswa</span>
            <span>⚖️</span>
          </div>
          <div class="mobile-body">
            <div class="mobile-card">
              <div style="display:flex; justify-content:space-between; align-items:center;">
                <span class="badge badge-amber" style="font-size:6pt;">KEDISIPLINAN</span>
                <span class="badge badge-rose" style="font-size:6.5pt; font-weight:800;">+5 POIN</span>
              </div>
              <strong style="font-size:7.5pt; display:block; margin-top:2px;">Terlambat Masuk Sekolah (>15 Menit)</strong>
              <span style="font-size:6.5pt; color:#64748b;">Siswa: Bagas Dewantara (X IPA 1)</span>
              <div style="margin-top:3px; font-size:6pt; color:#475569;">
                Keterangan: Terjebak macet, masuk gerbang jam 07.25 WIB.
              </div>
              <div style="margin-top:4px; display:flex; justify-content:space-between; align-items:center;">
                <span class="badge badge-blue" style="font-size:6pt;">Pelapor: Guru Piket</span>
                <span class="badge badge-green" style="font-size:6pt;">Selesai Dibina</span>
              </div>
            </div>

            <div class="mobile-card">
              <div style="display:flex; justify-content:space-between; align-items:center;">
                <span class="badge badge-rose" style="font-size:6pt;">PELANGGARAN BERAT</span>
                <span class="badge badge-rose" style="font-size:6.5pt; font-weight:800;">+25 POIN</span>
              </div>
              <strong style="font-size:7.5pt; display:block; margin-top:2px;">Meninggalkan Sekolah Tanpa Izin</strong>
              <span style="font-size:6.5pt; color:#64748b;">Siswa: Kevin Sanjaya (XI IPS 1)</span>
              <div style="margin-top:3px; font-size:6pt; color:#475569;">
                Keterangan: Memanjat pagar samping saat jam istirahat kedua.
              </div>
              <div style="margin-top:4px; display:flex; justify-content:space-between; align-items:center;">
                <span class="badge badge-rose" style="font-size:6pt;">Tindak Lanjut: SP 1</span>
              </div>
            </div>

            <div style="background:#be123c; color:white; text-align:center; padding:7px; border-radius:10px; font-weight:700; font-size:7.5pt;">
              + Laporkan Pelanggaran Siswa
            </div>
          </div>
        </div>
        <div class="ui-caption">UI Mobile: Catatan Pelanggaran Siswa</div>
      </div>

      <!-- Aturan Poin & Sanksi -->
      <div style="flex:1;">
        <h4 style="font-weight:700; font-size:10pt; color:#0f172a; margin-bottom:4px;">Tingkatan Poin & Konsekuensi Pembinaan:</h4>
        <table class="doc-table">
          <thead>
            <tr>
              <th>Rentang Poin</th>
              <th>Kategori Tindak Lanjut</th>
              <th>Pejabat yang Menangani</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td><strong>1 - 15 Poin</strong></td>
              <td>Peringatan Lisan & Pembinaan Ringan</td>
              <td>Guru Piket / Wali Kelas</td>
            </tr>
            <tr>
              <td><strong>16 - 30 Poin</strong></td>
              <td>Peringatan Tertulis & Panggilan Orang Tua Tahap 1</td>
              <td>Wali Kelas & Guru BK</td>
            </tr>
            <tr>
              <td><strong>31 - 50 Poin</strong></td>
              <td>Surat Peringatan 1 (SP 1) + Skorsing 3 Hari</td>
              <td>Waka Kesiswaan & Guru BK</td>
            </tr>
            <tr>
              <td><strong>51 - 75 Poin</strong></td>
              <td>Surat Peringatan 2 (SP 2) + Perjanjian Terakhir</td>
              <td>Waka Kesiswaan & Kepala Sekolah</td>
            </tr>
            <tr>
              <td><strong>> 75 Poin</strong></td>
              <td>Surat Peringatan 3 (SP 3) / Dikembalikan ke Orang Tua</td>
              <td>Rapat Pleno Dewan Guru & Kepala Sekolah</td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <h3 class="sub-title">2. Modul Kegiatan Ekstrakurikuler</h3>
    <p>
      Mengakomodasi pengelolaan ekskul wajib (seperti Pramuka) dan ekskul pilihan (Futsal, Basket, Paskibra, PMR, Rohis, Coding, dsb.):
    </p>
    <ul>
      <li><strong>Penetapan Pembina:</strong> Fleksibel mendukung pembina internal (guru sekolah) maupun pembina eksternal (pelatih profesional luar sekolah).</li>
      <li><strong>Pengisian Nilai Predikat:</strong> Pembina mengisi predikat (A / B / C / D) dan deskripsi capaian siswa (contoh: <em>"Sangat aktif dalam latihan baris-berbaris dan disiplin"</em>).</li>
      <li><strong>Rekap Nilai Ekstra per Kelas:</strong> Wali kelas dapat langsung mencetak lembar nilai ekskul satu kelas atau mengekspornya ke format Excel rapor.</li>
    </ul>

    <div class="page-footer">
      <span>Buku Panduan Aplikasi Jurnal Guru & Kesiswaan</span>
      <span>Halaman 7</span>
    </div>
  </div>

  <!-- HALAMAN 8: MASTER DATA & PENGATURAN -->
  <div class="page">
    <h2 class="section-title">⚙️ Bab 6: Pengaturan Sekolah & Master Data</h2>
    <p>
      Halaman Pengaturan Sekolah (khusus hak akses <strong>ADMIN</strong>) menyediakan pusat konfigurasi master data yang terorganisir rapi dalam 6 tab navigasi Material Design 3.
    </p>

    <div class="ui-showcase-center">
      <!-- Desktop Mockup Pengaturan -->
      <div class="desktop-frame no-break" style="max-width:650px;">
        <div class="desktop-toolbar">
          <div class="window-dots"><div class="dot dot-red"></div><div class="dot dot-yellow"></div><div class="dot dot-green"></div></div>
          <div class="window-address">https://jurnalguru.sch.id/dashboard/pengaturan</div>
        </div>
        <div class="desktop-body">
          <!-- Tab Pills -->
          <div style="display:flex; gap:4px; margin-bottom:10px; border-bottom:1px solid #e2e8f0; padding-bottom:6px;">
            <span class="badge badge-blue">🏢 Identitas & Kop</span>
            <span class="badge badge-purple">🏫 Kelas & Jurusan</span>
            <span class="badge" style="background:#e2e8f0; color:#475569;">📚 Mapel</span>
            <span class="badge" style="background:#e2e8f0; color:#475569;">⏰ Jam Pelajaran</span>
            <span class="badge" style="background:#e2e8f0; color:#475569;">📅 Tahun Ajaran</span>
            <span class="badge badge-rose">🛡️ Hak Akses Modul</span>
          </div>

          <div style="background:white; border:1px solid #e2e8f0; border-radius:8px; padding:10px;">
            <strong style="font-size:8.5pt; color:#0f172a; display:block; margin-bottom:4px;">🛡️ Konfigurasi Matriks Hak Akses Dinamis (RBAC)</strong>
            <p style="font-size:7pt; color:#64748b; margin-bottom:8px;">Pilih Peran untuk mengizinkan atau mencabut izin modul:</p>
            
            <div style="display:flex; gap:3px; margin-bottom:8px;">
              <span class="badge badge-blue" style="font-size:6.5pt;">Waka Kurikulum</span>
              <span class="badge" style="background:#f1f5f9; color:#475569; font-size:6.5pt;">Waka Kesiswaan</span>
              <span class="badge" style="background:#f1f5f9; color:#475569; font-size:6.5pt;">Guru BK</span>
              <span class="badge" style="background:#f1f5f9; color:#475569; font-size:6.5pt;">Guru Piket</span>
            </div>

            <table class="desktop-table-preview">
              <thead>
                <tr>
                  <th>Modul</th>
                  <th>Lihat (Read)</th>
                  <th>Kelola (Manage)</th>
                  <th>Fitur Khusus</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td><strong>Jadwal Pelajaran</strong></td>
                  <td>✅ Aktif</td>
                  <td>✅ Aktif</td>
                  <td>✅ Import Excel</td>
                </tr>
                <tr>
                  <td><strong>Buku Dispensasi</strong></td>
                  <td>✅ Aktif</td>
                  <td>❌ Non-Aktif</td>
                  <td>✅ Terbitkan Dispensasi</td>
                </tr>
                <tr>
                  <td><strong>Bimbingan Konseling</strong></td>
                  <td>✅ Aktif</td>
                  <td>❌ Non-Aktif</td>
                  <td>❌ Surat Ortu</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
    <div class="ui-caption">UI Desktop: Tab Konfigurasi Matriks Hak Akses Modul (RBAC)</div>

    <h3 class="sub-title">Fasilitas Master Data Terpadu:</h3>
    <ul>
      <li><strong>1. Identitas & Kop Surat:</strong> Mengatur nama resmi sekolah, alamat lengkap, kontak email/telepon, logo sekolah (mendukung konversi otomatis Google Drive direct link), serta nama dan NIP Kepala Sekolah untuk penandatanganan dokumen resmi.</li>
      <li><strong>2. Master Kelas & Jurusan:</strong> Mendukung jenjang kelas (10, 11, 12) dan jurusan (IPA, IPS, Bahasa, Otomotif, RPL, dsb.) lengkap dengan aksi impor/ekspor Excel.</li>
      <li><strong>3. Master Jam Pelajaran & Preset Kilat:</strong> Terdapat tombol sakelar preset kilat untuk memuat otomatis:
        <em>⚡ Preset Senin (Upacara)</em>, <em>⚡ Preset Jumat (Pendek)</em>, dan <em>⚡ Preset Reguler (Jam 1 - 10)</em>.
      </li>
      <li><strong>4. Matriks Hak Akses Modular Dinamis:</strong> Admin dapat mencabut atau memberikan izin *Read*, *Write*, *Manage*, atau *Fitur Khusus* kepada role tertentu tanpa harus mengubah baris kode program.</li>
    </ul>

    <div class="page-footer">
      <span>Buku Panduan Aplikasi Jurnal Guru & Kesiswaan</span>
      <span>Halaman 8</span>
    </div>
  </div>

  <!-- HALAMAN 9: PENUTUP & STANDAR OPERASIONAL -->
  <div class="page">
    <h2 class="section-title">✅ Bab 7: Standar Operasional & Tanya Jawab (FAQ)</h2>

    <h3 class="sub-title">1. Panduan Operasional Harian Guru (SOP)</h3>
    <table class="doc-table">
      <thead>
        <tr>
          <th>Waktu</th>
          <th>Aktivitas Guru / Staf</th>
          <th>Modul yang Digunakan</th>
        </tr>
      </thead>
      <tbody>
        <tr>
          <td><strong>06:45 - 07:15</strong></td>
          <td>Guru Piket hadir dan menerbitkan dispensasi bagi siswa yang terlambat atau bertugas.</td>
          <td><span class="badge badge-amber">Kesiswaan -> Dispensasi</span></td>
        </tr>
        <tr>
          <td><strong>Awal Jam KBM</strong></td>
          <td>Guru membuka HP, memilih kelas, dan mencentang siswa yang sakit/izin/alpa (1 menit).</td>
          <td><span class="badge badge-blue">Presensi Siswa</span></td>
        </tr>
        <tr>
          <td><strong>Akhir Jam KBM</strong></td>
          <td>Guru menginput materi pokok dan catatan capaian pembelajaran di kelas.</td>
          <td><span class="badge badge-blue">Jurnal Mengajar Guru</span></td>
        </tr>
        <tr>
          <td><strong>Pasca Ulangan/Tugas</strong></td>
          <td>Guru memasukkan skor perolehan siswa (skala 0 - 100) atau mengunggah file Excel.</td>
          <td><span class="badge badge-green">Input Nilai Siswa</span></td>
        </tr>
        <tr>
          <td><strong>Sore Hari (Evaluasi)</strong></td>
          <td>Guru BK dan Wali Kelas mengecek peta siswa red-flag dan rekap kehadiran harian.</td>
          <td><span class="badge badge-purple">BK -> Peta Red-Flag</span></td>
        </tr>
      </tbody>
    </table>

    <h3 class="sub-title">2. Pertanyaan yang Sering Diajukan (FAQ)</h3>
    <div style="margin-bottom:10px;">
      <strong style="font-size:9.5pt; color:#1e3a8a;">Q: Bagaimana jika layar HP saya kecil atau tidak sengaja tergeser melebar?</strong>
      <p style="font-size:9pt; margin-top:2px;">
        A: Aplikasi telah diperbarui dengan standar <em>True Mobile-First</em> dan isolasi batas viewport (<code>max-width: 100vw; overflow-x: hidden</code>). Seluruh tabel otomatis beralih menjadi kartu sentuh yang pas dengan lebar layar ponsel pintar apapun.
      </p>
    </div>

    <div style="margin-bottom:10px;">
      <strong style="font-size:9.5pt; color:#1e3a8a;">Q: Apa yang harus dilakukan jika saya lupa kata sandi akun guru?</strong>
      <p style="font-size:9pt; margin-top:2px;">
        A: Hubungi Administrator Sekolah. Admin dapat mereset kata sandi Anda melalui menu <em>Data Guru</em>. Saat Anda login kembali, sistem akan mewajibkan Anda membuat password baru yang hanya diketahui oleh Anda sendiri.
      </p>
    </div>

    <div style="margin-bottom:10px;">
      <strong style="font-size:9.5pt; color:#1e3a8a;">Q: Mengapa muncul peringatan 'BENTROK JAM ABSENSI' saat menyimpan presensi?</strong>
      <p style="font-size:9pt; margin-top:2px;">
        A: Fitur proteksi atomik mendeteksi bahwa kelas dan slot jam pelajaran tersebut sudah pernah diisi oleh guru lain pada hari yang sama. Hal ini untuk mencegah tumpang tindih data kehadiran siswa.
      </p>
    </div>

    <div class="callout callout-warning" style="margin-top:20px;">
      <strong>📞 Bantuan Teknis & Informasi:</strong>
      Untuk kendala akses, pembuatan akun guru baru, atau konsultasi pengelolaan jadwal KBM, silakan menghubungi Tim IT / Administrator Sekolah di Ruang Pengelola Data.
    </div>

    <div class="page-footer">
      <span>Buku Panduan Aplikasi Jurnal Guru & Kesiswaan</span>
      <span>Halaman 9 (Selesai)</span>
    </div>
  </div>

</body>
</html>
`;

const htmlFilePath = path.resolve('DOKUMENTASI_FITUR_APLIKASI_JURNAL_GURU.html');
const pdfFilePath = path.resolve('DOKUMENTASI_FITUR_APLIKASI_JURNAL_GURU.pdf');

fs.writeFileSync(htmlFilePath, htmlContent, 'utf8');
console.log("File HTML panduan berhasil dibuat di:", htmlFilePath);

console.log("Merender PDF resolusi tinggi via Edge Headless...");
const edgePath = 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe';
const cmd = `"${edgePath}" --headless=new --disable-gpu --no-pdf-header-footer --print-to-pdf="${pdfFilePath}" "file:///${htmlFilePath.replace(/\\/g, '/')}"`;

try {
  execSync(cmd, { stdio: 'inherit' });
  if (fs.existsSync(pdfFilePath)) {
    const stats = fs.statSync(pdfFilePath);
    console.log(`✅ BERHASIL! PDF Dokumentasi telah dibuat di: ${pdfFilePath}`);
    console.log(`Ukuran file: ${(stats.size / 1024).toFixed(1)} KB`);
  } else {
    console.error("❌ Gagal: File PDF tidak ditemukan.");
  }
} catch (error) {
  console.error("Terjadi error saat mengeksekusi Edge:", error.message);
} finally {
  // Simpan juga HTML sebagai arsip web atau hapus jika sudah jadi PDF
  console.log("Dokumentasi PDF siap digunakan.");
}


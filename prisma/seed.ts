import { PrismaClient, Role } from '@prisma/client'
import bcrypt from 'bcryptjs'

const prisma = new PrismaClient()

async function main() {
  const adminPassword = await bcrypt.hash('admin123', 10)

  // Create an initial Admin User
  const admin = await prisma.user.upsert({
    where: { username: 'admin' },
    update: {},
    create: {
      username: 'admin',
      password: adminPassword,
      name: 'Administrator',
      role: Role.ADMIN,
    },
  })

  console.log({ admin })
  
  // Seed default Pengaturan Sekolah
  const pengaturan = await prisma.pengaturanSekolah.findFirst()
  if (!pengaturan) {
    await prisma.pengaturanSekolah.create({
      data: {
        nama: 'SMA Negeri 1 Contoh',
        alamat: 'Jl. Pendidikan No. 1, Jakarta',
        email: 'info@sman1contoh.sch.id',
        website: 'https://sman1contoh.sch.id',
        noTelp: '021-12345678',
      }
    })
    console.log('Pengaturan Sekolah default created.')
  }

  // Seed default Jam Pelajaran (Jam 1 s/d 10)
  const defaultJam = [
    { jamKe: 1, jamMulai: '07:00', jamSelesai: '07:45', keterangan: 'KBM Jam Ke-1' },
    { jamKe: 2, jamMulai: '07:45', jamSelesai: '08:30', keterangan: 'KBM Jam Ke-2' },
    { jamKe: 3, jamMulai: '08:30', jamSelesai: '09:15', keterangan: 'KBM Jam Ke-3' },
    { jamKe: 4, jamMulai: '09:15', jamSelesai: '10:00', keterangan: 'KBM Jam Ke-4' },
    { jamKe: 5, jamMulai: '10:15', jamSelesai: '11:00', keterangan: 'KBM Jam Ke-5' },
    { jamKe: 6, jamMulai: '11:00', jamSelesai: '11:45', keterangan: 'KBM Jam Ke-6' },
    { jamKe: 7, jamMulai: '12:30', jamSelesai: '13:15', keterangan: 'KBM Jam Ke-7' },
    { jamKe: 8, jamMulai: '13:15', jamSelesai: '14:00', keterangan: 'KBM Jam Ke-8' },
    { jamKe: 9, jamMulai: '14:00', jamSelesai: '14:45', keterangan: 'KBM Jam Ke-9' },
    { jamKe: 10, jamMulai: '14:45', jamSelesai: '15:30', keterangan: 'KBM Jam Ke-10' },
  ]

  for (const j of defaultJam) {
    await prisma.jamPelajaran.upsert({
      where: {
        hari_jamKe: {
          hari: "Semua Hari",
          jamKe: j.jamKe,
        },
      },
      update: {},
      create: {
        hari: "Semua Hari",
        ...j,
      },
    })
  }
  console.log('Default Jam Pelajaran 1-10 created.')
}

main()
  .then(async () => {
    await prisma.$disconnect()
  })
  .catch(async (e) => {
    console.error(e)
    await prisma.$disconnect()
    process.exit(1)
  })

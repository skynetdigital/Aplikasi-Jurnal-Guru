-- DropForeignKey
ALTER TABLE "Siswa" DROP CONSTRAINT "Siswa_kelasId_fkey";

-- AlterTable
ALTER TABLE "Siswa" ALTER COLUMN "kelasId" DROP NOT NULL;

-- AddForeignKey
ALTER TABLE "Siswa" ADD CONSTRAINT "Siswa_kelasId_fkey" FOREIGN KEY ("kelasId") REFERENCES "Kelas"("id") ON DELETE SET NULL ON UPDATE CASCADE;

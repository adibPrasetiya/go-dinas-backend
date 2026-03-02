/*
  Warnings:

  - You are about to drop the column `nomorSP` on the `daftar_bayar` table. All the data in the column will be lost.
  - A unique constraint covering the columns `[suratPerintahId]` on the table `daftar_bayar` will be added. If there are existing duplicate values, this will fail.
  - Added the required column `suratPerintahId` to the `daftar_bayar` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE `daftar_bayar` DROP COLUMN `nomorSP`,
    ADD COLUMN `suratPerintahId` INTEGER NOT NULL;

-- CreateTable
CREATE TABLE `PejabatBerwenang` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `nama` VARCHAR(191) NOT NULL,
    `nip` VARCHAR(191) NOT NULL,
    `status` ENUM('PPK', 'BENDAHARA') NOT NULL,

    UNIQUE INDEX `PejabatBerwenang_status_key`(`status`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateIndex
CREATE UNIQUE INDEX `daftar_bayar_suratPerintahId_key` ON `daftar_bayar`(`suratPerintahId`);

-- AddForeignKey
ALTER TABLE `daftar_bayar` ADD CONSTRAINT `daftar_bayar_suratPerintahId_fkey` FOREIGN KEY (`suratPerintahId`) REFERENCES `surat_perintah`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

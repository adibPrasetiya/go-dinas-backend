/*
  Warnings:

  - Added the required column `tanggalDaftarBayar` to the `daftar_bayar` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE `daftar_bayar` ADD COLUMN `tanggalDaftarBayar` DATETIME(3) NOT NULL;

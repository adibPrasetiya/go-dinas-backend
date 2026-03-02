/*
  Warnings:

  - Added the required column `statusJaldis` to the `daftar_bayar` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE `daftar_bayar` ADD COLUMN `statusJaldis` ENUM('DALAM_KOTA', 'LUAR_KOTA') NOT NULL;

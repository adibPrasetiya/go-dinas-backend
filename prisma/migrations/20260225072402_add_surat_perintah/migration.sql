-- CreateTable
CREATE TABLE `surat_perintah` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `nomorSP` VARCHAR(191) NOT NULL,
    `tanggalSP` DATETIME(3) NOT NULL,
    `namaKegiatan` VARCHAR(191) NOT NULL,
    `pakaiMAK` BOOLEAN NOT NULL DEFAULT false,
    `nomorMAK` VARCHAR(191) NULL,
    `pakaiUndangan` BOOLEAN NOT NULL DEFAULT false,
    `nomorUndangan` VARCHAR(191) NULL,
    `tanggalUndangan` DATETIME(3) NULL,
    `perihalUndangan` VARCHAR(191) NULL,
    `pengundang` VARCHAR(191) NULL,
    `instansiPengundang` VARCHAR(191) NULL,
    `tanggalKegiatanMulai` DATETIME(3) NOT NULL,
    `tanggalKegiatanSelesai` DATETIME(3) NOT NULL,
    `kotaKegiatan` VARCHAR(191) NOT NULL,
    `provinsiKegiatan` VARCHAR(191) NOT NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    UNIQUE INDEX `surat_perintah_nomorSP_key`(`nomorSP`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `peserta_sp` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `suratPerintahId` INTEGER NOT NULL,
    `nama` VARCHAR(191) NOT NULL,
    `nip` VARCHAR(191) NOT NULL,
    `pangkat` VARCHAR(191) NOT NULL,
    `jabatan` VARCHAR(191) NOT NULL,
    `unitKerja` VARCHAR(191) NOT NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- AddForeignKey
ALTER TABLE `surat_perintah` ADD CONSTRAINT `surat_perintah_provinsiKegiatan_fkey` FOREIGN KEY (`provinsiKegiatan`) REFERENCES `uang_harian`(`provinsi`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `peserta_sp` ADD CONSTRAINT `peserta_sp_suratPerintahId_fkey` FOREIGN KEY (`suratPerintahId`) REFERENCES `surat_perintah`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

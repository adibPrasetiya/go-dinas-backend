-- CreateTable
CREATE TABLE `daftar_bayar` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `nomorSP` VARCHAR(191) NOT NULL,
    `namaKegiatan` VARCHAR(191) NOT NULL,
    `tanggalPelaksanaan` DATETIME(3) NOT NULL,
    `tempatPelaksanaan` VARCHAR(191) NOT NULL,
    `namaPPK` VARCHAR(191) NOT NULL,
    `nipPPK` VARCHAR(191) NOT NULL,
    `namaBendahara` VARCHAR(191) NOT NULL,
    `nipBendahara` VARCHAR(191) NOT NULL,
    `namaPembuat` VARCHAR(191) NOT NULL,
    `nipPembuat` VARCHAR(191) NOT NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `peserta_daftar_bayar` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `daftarBayarId` INTEGER NOT NULL,
    `nama` VARCHAR(191) NOT NULL,
    `nip` VARCHAR(191) NOT NULL,
    `pangkat` VARCHAR(191) NOT NULL,
    `jabatan` VARCHAR(191) NOT NULL,
    `unitKerja` VARCHAR(191) NOT NULL,
    `jumlahHari` INTEGER NOT NULL,
    `transportPerHari` INTEGER NOT NULL,
    `transportDiterima` INTEGER NOT NULL,

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- AddForeignKey
ALTER TABLE `peserta_daftar_bayar` ADD CONSTRAINT `peserta_daftar_bayar_daftarBayarId_fkey` FOREIGN KEY (`daftarBayarId`) REFERENCES `daftar_bayar`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

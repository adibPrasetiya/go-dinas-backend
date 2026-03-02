-- CreateTable
CREATE TABLE `uang_harian` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `provinsi` VARCHAR(191) NOT NULL,
    `dalamKota` INTEGER NOT NULL,
    `luarKota` INTEGER NOT NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    UNIQUE INDEX `uang_harian_provinsi_key`(`provinsi`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

import { prismaClient } from "../../core/app/database.js";
import { NotFoundError } from "../../error/not-found.error.js";
import { ConflictError } from "../../error/conflict.error.js";
import { BadRequestError } from "../../error/bad-request.error.js";
import { validate } from "../../utils/validator.utils.js";
import { createSchema, updateSchema, idSchema } from "./surat-perintah.validation.js";
import { formatTanggal, formatRentangTanggal } from "../../utils/date.utils.js";
import { renderPDF } from "../../utils/pdf.utils.js";

const includeRelations = {
  peserta: { orderBy: { id: "asc" } },
  uangHarian: { select: { provinsi: true, dalamKota: true, luarKota: true } },
};

const search = async ({ q, page, limit }) => {
  const take = limit;
  const skip = (page - 1) * limit;

  const where = q
    ? {
        OR: [
          { nomorSP: { contains: q } },
          { namaKegiatan: { contains: q } },
        ],
      }
    : {};

  const [data, total] = await prismaClient.$transaction([
    prismaClient.suratPerintah.findMany({
      where,
      orderBy: { createdAt: "desc" },
      skip,
      take,
      include: {
        peserta: { orderBy: { id: "asc" } },
        uangHarian: { select: { provinsi: true, dalamKota: true, luarKota: true } },
      },
    }),
    prismaClient.suratPerintah.count({ where }),
  ]);

  return {
    message: "Berhasil mengambil data surat perintah",
    data,
    pagination: {
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    },
  };
};

const getById = async (id) => {
  const data = await prismaClient.suratPerintah.findUnique({
    where: { id },
    include: includeRelations,
  });

  if (!data) {
    throw new NotFoundError(`Surat perintah dengan id ${id} tidak ditemukan`);
  }

  return {
    message: "Berhasil mengambil data surat perintah",
    data,
  };
};

const create = async (reqBody) => {
  reqBody = validate(createSchema, reqBody);

  const existingSP = await prismaClient.suratPerintah.findUnique({
    where: { nomorSP: reqBody.nomorSP },
  });

  if (existingSP) {
    throw new ConflictError(`Nomor SP ${reqBody.nomorSP} sudah ada`);
  }

  const uangHarian = await prismaClient.uangHarian.findUnique({
    where: { provinsi: reqBody.provinsiKegiatan },
  });

  if (!uangHarian) {
    throw new NotFoundError(
      `Provinsi "${reqBody.provinsiKegiatan}" tidak ditemukan di data uang harian`
    );
  }

  const { peserta, ...suratPerintahData } = reqBody;

  // Normalize optional string fields to null
  const normalized = Object.fromEntries(
    Object.entries(suratPerintahData).map(([k, v]) => [k, v === "" ? null : v])
  );

  const data = await prismaClient.suratPerintah.create({
    data: {
      ...normalized,
      peserta: { create: peserta },
    },
    include: includeRelations,
  });

  return {
    message: "Surat perintah berhasil dibuat",
    data,
  };
};

const update = async (id, reqBody) => {
  reqBody = validate(updateSchema, reqBody);

  const existing = await prismaClient.suratPerintah.findUnique({
    where: { id },
  });

  if (!existing) {
    throw new NotFoundError(`Surat perintah dengan id ${id} tidak ditemukan`);
  }

  if (reqBody.nomorSP && reqBody.nomorSP !== existing.nomorSP) {
    const duplicate = await prismaClient.suratPerintah.findUnique({
      where: { nomorSP: reqBody.nomorSP },
    });

    if (duplicate) {
      throw new ConflictError(`Nomor SP ${reqBody.nomorSP} sudah ada`);
    }
  }

  if (reqBody.provinsiKegiatan && reqBody.provinsiKegiatan !== existing.provinsiKegiatan) {
    const uangHarian = await prismaClient.uangHarian.findUnique({
      where: { provinsi: reqBody.provinsiKegiatan },
    });

    if (!uangHarian) {
      throw new NotFoundError(
        `Provinsi "${reqBody.provinsiKegiatan}" tidak ditemukan di data uang harian`
      );
    }
  }

  const { peserta, ...updateData } = reqBody;

  // Normalize optional string fields to null
  const normalized = Object.fromEntries(
    Object.entries(updateData).map(([k, v]) => [k, v === "" ? null : v])
  );

  let data;

  if (peserta) {
    data = await prismaClient.$transaction(async (tx) => {
      await tx.pesertaSP.deleteMany({ where: { suratPerintahId: id } });
      return tx.suratPerintah.update({
        where: { id },
        data: {
          ...normalized,
          peserta: { create: peserta },
        },
        include: includeRelations,
      });
    });
  } else {
    data = await prismaClient.suratPerintah.update({
      where: { id },
      data: normalized,
      include: includeRelations,
    });
  }

  return {
    message: "Surat perintah berhasil diperbarui",
    data,
  };
};

const remove = async (id) => {
  const existing = await prismaClient.suratPerintah.findUnique({
    where: { id },
  });

  if (!existing) {
    throw new NotFoundError(`Surat perintah dengan id ${id} tidak ditemukan`);
  }

  await prismaClient.suratPerintah.delete({ where: { id } });

  return {
    message: "Surat perintah berhasil dihapus",
  };
};

const generate = async (id) => {
  id = validate(idSchema, id);

  const { data: sp } = await getById(id);

  // Pilih template berdasarkan jumlah peserta
  const jumlahPeserta = sp.peserta.length;
  let templateKey;
  if (jumlahPeserta === 1) {
    templateKey = "satu";
  } else if (jumlahPeserta === 2) {
    templateKey = "dua";
  } else if (jumlahPeserta > 2) {
    templateKey = "banyak";
  } else {
    throw new BadRequestError(
      `SP harus memiliki minimal 1 peserta.`
    );
  }

  // Bangun array Dasar (bernomor ulang sesuai kondisi pakaiUndangan / pakaiMAK)
  const dasar = [];
  let nomorDasar = 1;
  if (sp.pakaiUndangan) {
    dasar.push({
      nomor: nomorDasar++,
      teks:
        `Surat ${sp.pengundang} Nomor ${sp.nomorUndangan} tanggal ` +
        `${formatTanggal(sp.tanggalUndangan)} perihal ${sp.perihalUndangan};`,
    });
  }
  if (sp.pakaiMAK) {
    dasar.push({
      nomor: nomorDasar++,
      teks:
        `DIPA Badan Siber dan Sandi Negara Tahun Anggaran ` +
        `${new Date(sp.tanggalSP).getFullYear()} pada MAK ${sp.nomorMAK};`,
    });
  }
  dasar.push({
    nomor: nomorDasar,
    teks: "Pertimbangan Pimpinan Badan Siber dan Sandi Negara.",
  });

  // Bangun context untuk Handlebars
  const context = {
    nomorSP: sp.nomorSP,
    tanggalSP: formatTanggal(sp.tanggalSP),
    namaKegiatan: sp.namaKegiatan,
    namaKegiatanUpper: sp.namaKegiatan.toUpperCase(),
    tanggalKegiatan: formatRentangTanggal(sp.tanggalKegiatanMulai, sp.tanggalKegiatanSelesai),
    kotaKegiatan: sp.kotaKegiatan,
    provinsiKegiatan: sp.provinsiKegiatan,
    dasar,
    peserta: sp.peserta.map((p, i) => ({
      nomor: i + 1,
      nama: p.nama,
      nip: p.nip,
      pangkat: p.pangkat,
      jabatan: p.jabatan,
      unitKerja: p.unitKerja,
    })),
  };

  return renderPDF(templateKey, context);
};

export default { search, getById, create, update, remove, generate };

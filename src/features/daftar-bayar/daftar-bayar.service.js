import { prismaClient } from "../../core/app/database.js";
import { NotFoundError } from "../../error/not-found.error.js";
import { ConflictError } from "../../error/conflict.error.js";
import { BadRequestError } from "../../error/bad-request.error.js";
import { validate } from "../../utils/validator.utils.js";
import { createSchema, updateSchema, idSchema } from "./daftar-bayar.validation.js";
import { renderPDF } from "../../utils/pdf.utils.js";
import { formatTanggal } from "../../utils/date.utils.js";
import { terbilang } from "../../utils/terbilang.utils.js";

const includeRelations = {
  peserta: { orderBy: { id: "asc" } },
  suratPerintah: { select: { id: true, nomorSP: true } },
};

const search = async ({ q, suratPerintahId, page, limit }) => {
  const take = limit;
  const skip = (page - 1) * limit;

  let where = {};
  if (suratPerintahId) {
    where.suratPerintahId = suratPerintahId;
  } else if (q) {
    where.OR = [
      { namaKegiatan: { contains: q } },
      { suratPerintah: { nomorSP: { contains: q } } },
    ];
  }

  const [data, total] = await prismaClient.$transaction([
    prismaClient.daftarBayar.findMany({
      where,
      orderBy: { createdAt: "desc" },
      skip,
      take,
      include: includeRelations,
    }),
    prismaClient.daftarBayar.count({ where }),
  ]);

  return {
    message: "Berhasil mengambil data daftar bayar",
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
  const data = await prismaClient.daftarBayar.findUnique({
    where: { id },
    include: includeRelations,
  });

  if (!data) {
    throw new NotFoundError(`Daftar bayar dengan id ${id} tidak ditemukan`);
  }

  return {
    message: "Berhasil mengambil data daftar bayar",
    data,
  };
};

// Hitung jumlah hari (inklusif: hari mulai dan hari selesai dihitung)
const hitungJumlahHari = (mulai, selesai) => {
  const ms = new Date(selesai) - new Date(mulai);
  return Math.floor(ms / (1000 * 60 * 60 * 24)) + 1;
};

// Create otomatis mengisi data dari SuratPerintah, PejabatBerwenang, dan Users
// Input: { suratPerintahId, tanggalDaftarBayar, statusJaldis }, username
const create = async (reqBody, username) => {
  reqBody = validate(createSchema, reqBody);

  const { suratPerintahId, tanggalDaftarBayar, statusJaldis } = reqBody;

  // Ambil data SuratPerintah beserta peserta dan uang harian
  const sp = await prismaClient.suratPerintah.findUnique({
    where: { id: suratPerintahId },
    include: {
      peserta: { orderBy: { id: "asc" } },
      uangHarian: true,
    },
  });

  if (!sp) {
    throw new NotFoundError(
      `Surat perintah dengan id ${suratPerintahId} tidak ditemukan`
    );
  }

  // Cek 1-to-1: satu SP hanya boleh punya satu daftar bayar
  const existingDB = await prismaClient.daftarBayar.findUnique({
    where: { suratPerintahId },
  });
  if (existingDB) {
    throw new ConflictError(
      "Daftar bayar untuk surat perintah ini sudah ada"
    );
  }

  // Ambil PejabatBerwenang (PPK & Bendahara) dan data user secara paralel
  const [ppk, bendahara, user] = await Promise.all([
    prismaClient.pejabatBerwenang.findUnique({ where: { status: "PPK" } }),
    prismaClient.pejabatBerwenang.findUnique({ where: { status: "BENDAHARA" } }),
    prismaClient.users.findUnique({ where: { username } }),
  ]);

  // Auto-kalkulasi
  const jumlahHari = hitungJumlahHari(
    sp.tanggalKegiatanMulai,
    sp.tanggalKegiatanSelesai
  );
  const transportPerHari =
    statusJaldis === "DALAM_KOTA"
      ? sp.uangHarian.dalamKota
      : sp.uangHarian.luarKota;
  const transportDiterima = jumlahHari * transportPerHari;

  // Auto-populate dari SP, PejabatBerwenang, dan Users
  const data = await prismaClient.daftarBayar.create({
    data: {
      suratPerintahId,
      namaKegiatan: sp.namaKegiatan,
      statusJaldis,
      tanggalDaftarBayar,
      tanggalPelaksanaan: sp.tanggalKegiatanMulai,
      tempatPelaksanaan: `${sp.kotaKegiatan}, ${sp.provinsiKegiatan}`,
      namaPPK: ppk?.nama ?? "",
      nipPPK: ppk?.nip ?? "",
      namaBendahara: bendahara?.nama ?? "",
      nipBendahara: bendahara?.nip ?? "",
      namaPembuat: user?.nama ?? "",
      nipPembuat: user?.nip ?? "",
      peserta: {
        create: sp.peserta.map((p) => ({
          nama: p.nama,
          nip: p.nip,
          pangkat: p.pangkat,
          jabatan: p.jabatan,
          unitKerja: p.unitKerja,
          jumlahHari,
          transportPerHari,
          transportDiterima,
        })),
      },
    },
    include: includeRelations,
  });

  return {
    message: "Daftar bayar berhasil dibuat",
    data,
  };
};

const update = async (id, reqBody) => {
  reqBody = validate(updateSchema, reqBody);

  const existing = await prismaClient.daftarBayar.findUnique({
    where: { id },
  });

  if (!existing) {
    throw new NotFoundError(`Daftar bayar dengan id ${id} tidak ditemukan`);
  }

  const { peserta, ...updateData } = reqBody;

  let data;

  if (peserta) {
    data = await prismaClient.$transaction(async (tx) => {
      await tx.pesertaDaftarBayar.deleteMany({ where: { daftarBayarId: id } });
      return tx.daftarBayar.update({
        where: { id },
        data: {
          ...updateData,
          peserta: { create: peserta },
        },
        include: includeRelations,
      });
    });
  } else {
    data = await prismaClient.daftarBayar.update({
      where: { id },
      data: updateData,
      include: includeRelations,
    });
  }

  return {
    message: "Daftar bayar berhasil diperbarui",
    data,
  };
};

const remove = async (id) => {
  const existing = await prismaClient.daftarBayar.findUnique({
    where: { id },
  });

  if (!existing) {
    throw new NotFoundError(`Daftar bayar dengan id ${id} tidak ditemukan`);
  }

  await prismaClient.daftarBayar.delete({ where: { id } });

  return {
    message: "Daftar bayar berhasil dihapus",
  };
};

// Format angka jadi "Rp 170.000"
const formatRp = (n) =>
  "Rp " + Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ".");

const generate = async (id) => {
  id = validate(idSchema, id);

  const { data: db } = await getById(id);

  if (!db.peserta || db.peserta.length === 0) {
    throw new BadRequestError("Daftar bayar harus memiliki minimal 1 peserta.");
  }

  const totalTransport = db.peserta.reduce(
    (sum, p) => sum + (p.transportDiterima ?? 0),
    0
  );

  const context = {
    nomorSP             : db.suratPerintah?.nomorSP ?? "",
    namaKegiatanUpper   : db.namaKegiatan.toUpperCase(),
    tanggalPelaksanaanUpper: formatTanggal(db.tanggalPelaksanaan).toUpperCase(),
    tempatPelaksanaanUpper : db.tempatPelaksanaan.toUpperCase(),
    tanggalDaftarBayar  : formatTanggal(db.tanggalDaftarBayar),
    namaPPK             : db.namaPPK || ".....................",
    nipPPK              : db.nipPPK  || ".....................",
    namaBendahara       : db.namaBendahara || ".....................",
    nipBendahara        : db.nipBendahara  || ".....................",
    namaPembuat         : db.namaPembuat || ".....................",
    nipPembuat          : db.nipPembuat  || ".....................",
    jumlahTotal         : formatRp(totalTransport),
    jumlahTotalTerbilang: terbilang(totalTransport),
    peserta: db.peserta.map((p, i) => ({
      nomor           : i + 1,
      nama            : p.nama,
      nip             : p.nip,
      pangkat         : p.pangkat,
      jabatan         : p.jabatan,
      unitKerja       : p.unitKerja,
      jumlahHari      : p.jumlahHari,
      transportPerHari: formatRp(p.transportPerHari),
      transportDiterima: formatRp(p.transportDiterima),
    })),
  };

  return renderPDF("daftar-bayar", context);
};

export default { search, getById, create, update, remove, generate };

import { prismaClient } from "../../core/app/database.js";
import { NotFoundError } from "../../error/not-found.error.js";
import { BadRequestError } from "../../error/bad-request.error.js";
import { validate } from "../../utils/validator.utils.js";
import { hitungLamaPerjalanan, formatTanggal } from "../../utils/date.utils.js";
import { terbilang } from "../../utils/terbilang.utils.js";
import { renderPDF } from "../../utils/pdf.utils.js";
import { createSchema, updateSchema, idSchema } from "./tabel-nominatif.validation.js";

const search = async ({ q, nomorSP, page, limit }) => {
  const take = limit;
  const skip = (page - 1) * limit;

  let where = {};
  if (nomorSP) {
    where.nomorSP = nomorSP; // exact match untuk filter per-SP
  } else if (q) {
    where.OR = [
      { nomorSP: { contains: q } },
      { namaSatker: { contains: q } },
      { kodeKegiatan: { contains: q } },
    ];
  }

  const [data, total] = await prismaClient.$transaction([
    prismaClient.tabelNominatif.findMany({
      where,
      orderBy: { createdAt: "desc" },
      skip,
      take,
      include: { _count: { select: { peserta: true } } },
    }),
    prismaClient.tabelNominatif.count({ where }),
  ]);

  return {
    message: "Berhasil mengambil data tabel nominatif",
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
  const data = await prismaClient.tabelNominatif.findUnique({
    where: { id },
    include: { peserta: { orderBy: { id: "asc" } } },
  });

  if (!data) {
    throw new NotFoundError(`Tabel nominatif dengan id ${id} tidak ditemukan`);
  }

  return {
    message: "Berhasil mengambil data tabel nominatif",
    data,
  };
};

// Create otomatis mengisi data dari SP, DaftarBayar, Satker, PejabatBerwenang
// Input: { suratPerintahId, kotaBerangkat }
const create = async (reqBody) => {
  reqBody = validate(createSchema, reqBody);
  const { suratPerintahId, kotaBerangkat } = reqBody;

  // Ambil SP beserta peserta dan uang harian
  const sp = await prismaClient.suratPerintah.findUnique({
    where: { id: suratPerintahId },
    include: {
      peserta: { orderBy: { id: "asc" } },
      uangHarian: true,
    },
  });
  if (!sp) {
    throw new NotFoundError(`Surat perintah dengan id ${suratPerintahId} tidak ditemukan`);
  }

  // Ambil DaftarBayar untuk mendapatkan tanggalNominatif dan statusJaldis
  const daftarBayar = await prismaClient.daftarBayar.findUnique({
    where: { suratPerintahId },
  });
  if (!daftarBayar) {
    throw new NotFoundError(
      "Daftar bayar untuk surat perintah ini belum dibuat. Buat daftar bayar terlebih dahulu."
    );
  }

  // Ambil Satker
  const satker = await prismaClient.satker.findFirst();
  if (!satker) {
    throw new NotFoundError("Data satker belum diatur. Atur satker terlebih dahulu di menu Pengaturan.");
  }

  // Ambil PPK
  const ppk = await prismaClient.pejabatBerwenang.findUnique({ where: { status: "PPK" } });

  // Hitung lama perjalanan
  const lamaPerjalanan = hitungLamaPerjalanan(sp.tanggalKegiatanMulai, sp.tanggalKegiatanSelesai);

  // Biaya transport: rate per hari × lama perjalanan, disesuaikan statusJaldis
  const rateTransport =
    daftarBayar.statusJaldis === "DALAM_KOTA"
      ? (sp.uangHarian?.dalamKota ?? 0)
      : (sp.uangHarian?.luarKota ?? 0);
  const biayaTransport = rateTransport * lamaPerjalanan;

  const data = await prismaClient.tabelNominatif.create({
    data: {
      namaSatker: satker.namaSatker,
      kodeSatker: satker.kodeSatker,
      kodeKegiatan: sp.nomorMAK ?? "",
      rekeningBendahara: satker.rekeningBendahara,
      nomorSP: sp.nomorSP,
      tanggalSP: sp.tanggalSP,
      tanggalNominatif: daftarBayar.tanggalDaftarBayar,
      namaPPK: ppk?.nama ?? "",
      nipPPK: ppk?.nip ?? "",
      peserta: {
        create: sp.peserta.map((p) => ({
          nama: p.nama,
          nip: p.nip,
          jabatan: p.jabatan,
          gol: "C",
          kotaBerangkat,
          kotaTujuan: sp.kotaKegiatan,
          tanggalBerangkat: sp.tanggalKegiatanMulai,
          tanggalKembali: sp.tanggalKegiatanSelesai,
          lamaPerjalanan,
          biayaTransport,
          uangHarian: 0,
          biayaTaxi: 0,
          jumlah: biayaTransport,
        })),
      },
    },
    include: { peserta: { orderBy: { id: "asc" } } },
  });

  return {
    message: "Tabel nominatif berhasil dibuat",
    data,
  };
};

const update = async (id, reqBody) => {
  reqBody = validate(updateSchema, reqBody);

  const existing = await prismaClient.tabelNominatif.findUnique({ where: { id } });
  if (!existing) {
    throw new NotFoundError(`Tabel nominatif dengan id ${id} tidak ditemukan`);
  }

  const { peserta, ...updateData } = reqBody;

  let data;
  if (peserta !== undefined) {
    // Hapus semua peserta lama, buat ulang dari array baru
    data = await prismaClient.$transaction(async (tx) => {
      await tx.pesertaNominatif.deleteMany({ where: { tabelNominatifId: id } });
      return tx.tabelNominatif.update({
        where: { id },
        data: {
          ...updateData,
          peserta: { create: peserta },
        },
        include: { peserta: { orderBy: { id: "asc" } } },
      });
    });
  } else {
    data = await prismaClient.tabelNominatif.update({
      where: { id },
      data: updateData,
      include: { peserta: { orderBy: { id: "asc" } } },
    });
  }

  return {
    message: "Tabel nominatif berhasil diperbarui",
    data,
  };
};

const remove = async (id) => {
  const existing = await prismaClient.tabelNominatif.findUnique({ where: { id } });
  if (!existing) {
    throw new NotFoundError(`Tabel nominatif dengan id ${id} tidak ditemukan`);
  }

  await prismaClient.tabelNominatif.delete({ where: { id } });

  return {
    message: "Tabel nominatif berhasil dihapus",
  };
};

// Format angka dengan titik ribuan tanpa prefix "Rp": "170.000"
const formatAngka = (n) => {
  const num = Math.round(n ?? 0);
  return num === 0 ? "0" : num.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ".");
};

const generate = async (id) => {
  id = validate(idSchema, id);

  const { data: tn } = await getById(id);

  if (!tn.peserta || tn.peserta.length === 0) {
    throw new BadRequestError("Tabel nominatif harus memiliki minimal 1 peserta.");
  }

  const totalBiayaTransport = tn.peserta.reduce((s, p) => s + (p.biayaTransport ?? 0), 0);
  const totalUangHarian     = tn.peserta.reduce((s, p) => s + (p.uangHarian ?? 0), 0);
  const totalBiayaTaxi      = tn.peserta.reduce((s, p) => s + (p.biayaTaxi ?? 0), 0);
  const totalJumlah         = tn.peserta.reduce((s, p) => s + (p.jumlah ?? 0), 0);

  const context = {
    namaSatker           : tn.namaSatker,
    kodeSatker           : tn.kodeSatker,
    kodeKegiatan         : tn.kodeKegiatan,
    rekeningBendahara    : tn.rekeningBendahara,
    nomorSP              : tn.nomorSP,
    tanggalSP            : formatTanggal(tn.tanggalSP),
    tanggalNominatif     : formatTanggal(tn.tanggalNominatif),
    namaPPK              : tn.namaPPK || ".....................",
    nipPPK               : tn.nipPPK  || ".....................",
    totalBiayaTransport  : formatAngka(totalBiayaTransport),
    totalUangHarian      : formatAngka(totalUangHarian),
    totalBiayaTaxi       : formatAngka(totalBiayaTaxi),
    totalJumlah          : formatAngka(totalJumlah),
    jumlahTotalTerbilang : terbilang(totalJumlah),
    peserta: tn.peserta.map((p, i) => ({
      nomor           : i + 1,
      nama            : p.nama,
      nip             : p.nip,
      jabatan         : p.jabatan,
      gol             : p.gol,
      kotaBerangkat   : p.kotaBerangkat,
      kotaTujuan      : p.kotaTujuan,
      tanggalBerangkat: formatTanggal(p.tanggalBerangkat),
      tanggalKembali  : formatTanggal(p.tanggalKembali),
      lamaPerjalanan  : `${p.lamaPerjalanan} Hari`,
      biayaTransport  : formatAngka(p.biayaTransport),
      uangHarian      : formatAngka(p.uangHarian),
      biayaTaxi       : formatAngka(p.biayaTaxi),
      jumlah          : formatAngka(p.jumlah),
    })),
  };

  return renderPDF("nominatif", context);
};

export default { search, getById, create, update, remove, generate };

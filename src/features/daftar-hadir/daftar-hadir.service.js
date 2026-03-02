import { prismaClient } from "../../core/app/database.js";
import { NotFoundError } from "../../error/not-found.error.js";
import { BadRequestError } from "../../error/bad-request.error.js";
import { renderPDF } from "../../utils/pdf.utils.js";
import { formatTanggal, getNamaHari, getDateRange } from "../../utils/date.utils.js";

const generate = async (suratPerintahId) => {
  const id = Number(suratPerintahId);
  if (!Number.isInteger(id) || id < 1) {
    throw new BadRequestError("ID surat perintah tidak valid");
  }

  const sp = await prismaClient.suratPerintah.findUnique({
    where: { id },
    include: { peserta: { orderBy: { id: "asc" } } },
  });

  if (!sp) {
    throw new NotFoundError(`Surat perintah dengan id ${id} tidak ditemukan`);
  }

  const dateRange = getDateRange(sp.tanggalKegiatanMulai, sp.tanggalKegiatanSelesai);

  // Setiap peserta = 2 baris HTML (nama + NIP), rowspan mencakup seluruh peserta
  const pesertaRowspan = sp.peserta.length * 2;

  const hariList = dateRange.map((date) => ({
    hari             : getNamaHari(date),
    tanggal          : formatTanggal(date),
    namaKegiatanUpper: sp.namaKegiatan.toUpperCase(),
    nomorSP          : sp.nomorSP,
    tanggalSP        : formatTanggal(sp.tanggalSP),
    pesertaRowspan,
    peserta: sp.peserta.map((p, i) => ({
      nomor: i + 1,
      nama : p.nama,
      nip  : p.nip,
    })),
  }));

  return renderPDF("daftar-hadir", { hariList });
};

export default { generate };

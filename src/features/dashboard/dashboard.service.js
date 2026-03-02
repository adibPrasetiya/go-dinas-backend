import { prismaClient } from "../../core/app/database.js";

const getKeuangan = async ({ nomorMAK, tahun, bulan }) => {
  // ── Filter SuratPerintah ────────────────────────────────────────────────────
  const where = {};

  if (nomorMAK) {
    where.nomorMAK  = nomorMAK;
    where.pakaiMAK  = true;
  }

  if (tahun) {
    const y = parseInt(tahun, 10);
    const m = bulan ? parseInt(bulan, 10) : null;

    where.tanggalSP = m
      ? { gte: new Date(y, m - 1, 1), lt: new Date(y, m, 1) }
      : { gte: new Date(y, 0, 1),     lt: new Date(y + 1, 0, 1) };
  }

  // ── Query SuratPerintah + DaftarBayar (1:1) ────────────────────────────────
  const spList = await prismaClient.suratPerintah.findMany({
    where,
    orderBy: { tanggalSP: "desc" },
    select: {
      id: true,
      nomorSP: true,
      tanggalSP: true,
      namaKegiatan: true,
      pakaiMAK: true,
      nomorMAK: true,
      tanggalKegiatanMulai: true,
      tanggalKegiatanSelesai: true,
      kotaKegiatan: true,
      provinsiKegiatan: true,
      peserta: { select: { id: true } },
      daftarBayar: {
        select: {
          id: true,
          statusJaldis: true,
          tanggalDaftarBayar: true,
          peserta: { select: { transportDiterima: true, jumlahHari: true, transportPerHari: true } },
        },
      },
    },
  });

  // ── Query TabelNominatif via nomorSP (no FK relation) ──────────────────────
  const nomorSPList = spList.map((sp) => sp.nomorSP);

  const tnList = nomorSPList.length > 0
    ? await prismaClient.tabelNominatif.findMany({
        where: { nomorSP: { in: nomorSPList } },
        select: {
          id: true,
          nomorSP: true,
          tanggalNominatif: true,
          peserta: { select: { jumlah: true, biayaTransport: true, uangHarian: true, biayaTaxi: true } },
        },
      })
    : [];

  // nomorSP → TabelNominatif (ambil yang pertama jika ada duplikat)
  const tnMap = new Map(tnList.map((tn) => [tn.nomorSP, tn]));

  // ── Gabungkan data per kegiatan ────────────────────────────────────────────
  const kegiatan = spList.map((sp) => {
    const db = sp.daftarBayar ?? null;
    const tn = tnMap.get(sp.nomorSP) ?? null;

    const jumlahPeserta      = sp.peserta.length;
    const totalTransport     = db ? db.peserta.reduce((s, p) => s + (p.transportDiterima ?? 0), 0) : 0;
    const totalNominatif     = tn ? tn.peserta.reduce((s, p) => s + (p.jumlah ?? 0), 0)           : 0;
    const jumlahHari         = db?.peserta?.[0]?.jumlahHari        ?? 0;
    const transportPerHari   = db?.peserta?.[0]?.transportPerHari  ?? 0;

    return {
      id:                     sp.id,
      nomorSP:                sp.nomorSP,
      tanggalSP:              sp.tanggalSP,
      namaKegiatan:           sp.namaKegiatan,
      pakaiMAK:               sp.pakaiMAK,
      nomorMAK:               sp.nomorMAK,
      tanggalKegiatanMulai:   sp.tanggalKegiatanMulai,
      tanggalKegiatanSelesai: sp.tanggalKegiatanSelesai,
      kotaKegiatan:           sp.kotaKegiatan,
      provinsiKegiatan:       sp.provinsiKegiatan,
      jumlahPeserta,
      daftarBayar: db ? {
        id:                 db.id,
        statusJaldis:       db.statusJaldis,
        tanggalDaftarBayar: db.tanggalDaftarBayar,
        jumlahHari,
        transportPerHari,
        totalTransport,
      } : null,
      tabelNominatif: tn ? {
        id:               tn.id,
        tanggalNominatif: tn.tanggalNominatif,
        totalNominatif,
      } : null,
    };
  });

  // ── Statistik agregat ──────────────────────────────────────────────────────
  const totalKegiatan    = kegiatan.length;
  const totalDenganDB    = kegiatan.filter((k) => k.daftarBayar    !== null).length;
  const totalDenganTN    = kegiatan.filter((k) => k.tabelNominatif !== null).length;
  const totalDana        = kegiatan.reduce((s, k) => s + (k.daftarBayar?.totalTransport ?? 0), 0);
  const totalPenerima    = kegiatan.reduce((s, k) => s + k.jumlahPeserta, 0);

  // Bulan berjalan (filter berdasarkan tanggalSP)
  const now = new Date();
  const kegiatanBulanIni = kegiatan.filter((k) => {
    const d = new Date(k.tanggalSP);
    return d.getFullYear() === now.getFullYear() && d.getMonth() === now.getMonth();
  });
  const danaBulanIni = kegiatanBulanIni.reduce((s, k) => s + (k.daftarBayar?.totalTransport ?? 0), 0);

  return {
    message: "Berhasil mengambil data keuangan perjalanan dinas",
    stats: {
      totalKegiatan,
      totalDenganDB,
      totalDenganTN,
      totalDana,
      totalPenerima,
      kegiatanBulanIni: kegiatanBulanIni.length,
      danaBulanIni,
    },
    data: kegiatan,
  };
};

export default { getKeuangan };

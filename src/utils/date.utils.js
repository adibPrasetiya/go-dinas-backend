const BULAN = [
  "Januari", "Februari", "Maret", "April", "Mei", "Juni",
  "Juli", "Agustus", "September", "Oktober", "November", "Desember",
];

const HARI = ["Minggu", "Senin", "Selasa", "Rabu", "Kamis", "Jumat", "Sabtu"];

/**
 * Format tanggal ke Bahasa Indonesia: "20 Februari 2026"
 * @param {Date|string} date
 * @returns {string}
 */
export const formatTanggal = (date) => {
  const d = new Date(date);
  return `${d.getDate()} ${BULAN[d.getMonth()]} ${d.getFullYear()}`;
};

/**
 * Format rentang tanggal kegiatan:
 *   Tanggal sama                    → "20 Februari 2026"  (1 hari)
 *   Hari berbeda, bulan+tahun sama  → "10 - 12 Februari 2026"
 *   Bulan berbeda, tahun sama       → "28 Februari - 2 Maret 2026"
 *   Tahun berbeda                   → "30 Desember 2025 - 2 Januari 2026"
 * @param {Date|string} mulai
 * @param {Date|string} selesai
 * @returns {string}
 */
/**
 * Nama hari Bahasa Indonesia dari tanggal.
 * Menggunakan UTC day agar konsisten dengan getDateRange.
 * @param {Date|string} date
 * @returns {string} e.g. "Senin"
 */
export const getNamaHari = (date) => {
  return HARI[new Date(date).getUTCDay()];
};

/**
 * Menghasilkan array Date dari tanggal mulai sampai selesai (inklusif).
 * Diiterasi berdasarkan UTC midnight agar tidak terpengaruh DST.
 * @param {Date|string} mulai
 * @param {Date|string} selesai
 * @returns {Date[]}
 */
export const getDateRange = (mulai, selesai) => {
  const m = new Date(mulai);
  const s = new Date(selesai);
  const startMs = Date.UTC(m.getUTCFullYear(), m.getUTCMonth(), m.getUTCDate());
  const endMs   = Date.UTC(s.getUTCFullYear(), s.getUTCMonth(), s.getUTCDate());
  const dates = [];
  for (let ms = startMs; ms <= endMs; ms += 86_400_000) {
    dates.push(new Date(ms));
  }
  return dates;
};

/**
 * Hitung lama perjalanan dalam hari (tanggal selesai - tanggal mulai).
 * @param {Date|string} mulai
 * @param {Date|string} selesai
 * @returns {number}
 */
export const hitungLamaPerjalanan = (mulai, selesai) => {
  const ms = new Date(selesai) - new Date(mulai);
  return Math.floor(ms / (1000 * 60 * 60 * 24)) + 1;
};

export const formatRentangTanggal = (mulai, selesai) => {
  const m = new Date(mulai);
  const s = new Date(selesai);

  // Tanggal mulai dan selesai identik → tampilkan 1 hari saja
  if (
    m.getFullYear() === s.getFullYear() &&
    m.getMonth() === s.getMonth() &&
    m.getDate() === s.getDate()
  ) {
    return formatTanggal(m);
  }

  if (m.getFullYear() !== s.getFullYear()) {
    return `${formatTanggal(m)} - ${formatTanggal(s)}`;
  }
  if (m.getMonth() !== s.getMonth()) {
    return `${m.getDate()} ${BULAN[m.getMonth()]} - ${s.getDate()} ${BULAN[s.getMonth()]} ${s.getFullYear()}`;
  }
  return `${m.getDate()} - ${s.getDate()} ${BULAN[s.getMonth()]} ${s.getFullYear()}`;
};

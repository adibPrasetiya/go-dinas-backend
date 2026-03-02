const SATUAN = [
  "", "Satu", "Dua", "Tiga", "Empat", "Lima",
  "Enam", "Tujuh", "Delapan", "Sembilan",
];

function ratusan(n) {
  if (n === 0) return "";
  const ratus = Math.floor(n / 100);
  const sisa  = n % 100;

  let result = "";
  if (ratus === 1) result = "Seratus";
  else if (ratus > 1) result = SATUAN[ratus] + " Ratus";

  if (sisa > 0) {
    if (result) result += " ";
    if (sisa < 10)        result += SATUAN[sisa];
    else if (sisa === 10) result += "Sepuluh";
    else if (sisa === 11) result += "Sebelas";
    else if (sisa < 20)   result += SATUAN[sisa - 10] + " Belas";
    else {
      result += SATUAN[Math.floor(sisa / 10)] + " Puluh";
      if (sisa % 10 > 0) result += " " + SATUAN[sisa % 10];
    }
  }
  return result;
}

/**
 * Mengonversi angka bulat non-negatif ke kata Rupiah Bahasa Indonesia.
 * Contoh: 510000 → "Lima Ratus Sepuluh Ribu Rupiah"
 * @param {number} n
 * @returns {string}
 */
export function terbilang(n) {
  if (n === 0) return "Nol Rupiah";

  const parts = [];

  const triliun = Math.floor(n / 1_000_000_000_000);
  if (triliun > 0) parts.push(ratusan(triliun) + " Triliun");

  const miliar = Math.floor((n % 1_000_000_000_000) / 1_000_000_000);
  if (miliar === 1) parts.push("Satu Miliar");
  else if (miliar > 1) parts.push(ratusan(miliar) + " Miliar");

  const juta = Math.floor((n % 1_000_000_000) / 1_000_000);
  if (juta === 1) parts.push("Satu Juta");
  else if (juta > 1) parts.push(ratusan(juta) + " Juta");

  const ribu = Math.floor((n % 1_000_000) / 1_000);
  if (ribu === 1) parts.push("Seribu");
  else if (ribu > 1) parts.push(ratusan(ribu) + " Ribu");

  const sisa = n % 1_000;
  if (sisa > 0) parts.push(ratusan(sisa));

  return parts.join(" ") + " Rupiah";
}

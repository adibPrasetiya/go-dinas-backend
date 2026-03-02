import Joi from "joi";

const pesertaSchema = Joi.object({
  nama: Joi.string().max(255).required().messages({
    "string.base": "Nama harus berupa teks",
    "string.max": "Nama maksimal 255 karakter",
    "any.required": "Nama wajib diisi",
  }),
  nip: Joi.string().max(255).required().messages({
    "string.base": "NIP harus berupa teks",
    "string.max": "NIP maksimal 255 karakter",
    "any.required": "NIP wajib diisi",
  }),
  jabatan: Joi.string().max(255).required().messages({
    "string.base": "Jabatan harus berupa teks",
    "string.max": "Jabatan maksimal 255 karakter",
    "any.required": "Jabatan wajib diisi",
  }),
  gol: Joi.string().max(50).required().messages({
    "string.base": "Golongan harus berupa teks",
    "string.max": "Golongan maksimal 50 karakter",
    "any.required": "Golongan wajib diisi",
  }),
  kotaBerangkat: Joi.string().max(255).required().messages({
    "string.base": "Kota berangkat harus berupa teks",
    "string.max": "Kota berangkat maksimal 255 karakter",
    "any.required": "Kota berangkat wajib diisi",
  }),
  kotaTujuan: Joi.string().max(255).required().messages({
    "string.base": "Kota tujuan harus berupa teks",
    "string.max": "Kota tujuan maksimal 255 karakter",
    "any.required": "Kota tujuan wajib diisi",
  }),
  tanggalBerangkat: Joi.date().iso().required().messages({
    "date.base": "Tanggal berangkat tidak valid",
    "date.format": "Tanggal berangkat harus format ISO",
    "any.required": "Tanggal berangkat wajib diisi",
  }),
  tanggalKembali: Joi.date().iso().required().messages({
    "date.base": "Tanggal kembali tidak valid",
    "date.format": "Tanggal kembali harus format ISO",
    "any.required": "Tanggal kembali wajib diisi",
  }),
  lamaPerjalanan: Joi.number().integer().min(0).required().messages({
    "number.base": "Lama perjalanan harus berupa angka",
    "number.integer": "Lama perjalanan harus bilangan bulat",
    "number.min": "Lama perjalanan tidak boleh negatif",
    "any.required": "Lama perjalanan wajib diisi",
  }),
  biayaTransport: Joi.number().integer().min(0).required().messages({
    "number.base": "Biaya transport harus berupa angka",
    "number.integer": "Biaya transport harus bilangan bulat",
    "number.min": "Biaya transport tidak boleh negatif",
    "any.required": "Biaya transport wajib diisi",
  }),
  uangHarian: Joi.number().integer().min(0).required().messages({
    "number.base": "Uang harian harus berupa angka",
    "number.integer": "Uang harian harus bilangan bulat",
    "number.min": "Uang harian tidak boleh negatif",
    "any.required": "Uang harian wajib diisi",
  }),
  biayaTaxi: Joi.number().integer().min(0).required().messages({
    "number.base": "Biaya taxi harus berupa angka",
    "number.integer": "Biaya taxi harus bilangan bulat",
    "number.min": "Biaya taxi tidak boleh negatif",
    "any.required": "Biaya taxi wajib diisi",
  }),
  jumlah: Joi.number().integer().min(0).required().messages({
    "number.base": "Jumlah harus berupa angka",
    "number.integer": "Jumlah harus bilangan bulat",
    "number.min": "Jumlah tidak boleh negatif",
    "any.required": "Jumlah wajib diisi",
  }),
});

// Create hanya butuh suratPerintahId + kotaBerangkat
// Semua data lain diisi otomatis dari tabel terkait
export const createSchema = Joi.object({
  suratPerintahId: Joi.number().integer().positive().required().messages({
    "number.base": "ID surat perintah harus berupa angka",
    "number.integer": "ID surat perintah harus bilangan bulat",
    "number.positive": "ID surat perintah harus positif",
    "any.required": "ID surat perintah wajib diisi",
  }),
  kotaBerangkat: Joi.string().max(255).required().messages({
    "string.empty": "Kota berangkat tidak boleh kosong",
    "string.max": "Kota berangkat maksimal 255 karakter",
    "any.required": "Kota berangkat wajib diisi",
  }),
});

// Update bisa mengubah semua field header maupun peserta
export const updateSchema = Joi.object({
  namaSatker: Joi.string().max(255).messages({
    "string.empty": "Nama satker tidak boleh kosong",
    "string.max": "Nama satker maksimal 255 karakter",
  }),
  kodeSatker: Joi.string().max(100).messages({
    "string.empty": "Kode satker tidak boleh kosong",
    "string.max": "Kode satker maksimal 100 karakter",
  }),
  kodeKegiatan: Joi.string().max(100).messages({
    "string.empty": "Kode kegiatan tidak boleh kosong",
    "string.max": "Kode kegiatan maksimal 100 karakter",
  }),
  rekeningBendahara: Joi.string().max(100).messages({
    "string.empty": "Rekening bendahara tidak boleh kosong",
    "string.max": "Rekening bendahara maksimal 100 karakter",
  }),
  nomorSP: Joi.string().max(255).messages({
    "string.empty": "Nomor SP tidak boleh kosong",
    "string.max": "Nomor SP maksimal 255 karakter",
  }),
  tanggalSP: Joi.date().iso().messages({
    "date.base": "Tanggal SP tidak valid",
    "date.format": "Tanggal SP harus format ISO",
  }),
  tanggalNominatif: Joi.date().iso().messages({
    "date.base": "Tanggal nominatif tidak valid",
    "date.format": "Tanggal nominatif harus format ISO",
  }),
  namaPPK: Joi.string().max(255).messages({
    "string.empty": "Nama PPK tidak boleh kosong",
    "string.max": "Nama PPK maksimal 255 karakter",
  }),
  nipPPK: Joi.string().max(255).messages({
    "string.empty": "NIP PPK tidak boleh kosong",
    "string.max": "NIP PPK maksimal 255 karakter",
  }),
  peserta: Joi.array().items(pesertaSchema).min(1).messages({
    "array.base": "Peserta harus berupa array",
    "array.min": "Minimal 1 peserta harus diisi",
  }),
})
  .min(1)
  .messages({
    "object.min": "Minimal satu field harus diisi untuk update",
  });

export const idSchema = Joi.number().integer().positive().required().messages({
  "number.base": "ID harus berupa angka",
  "number.integer": "ID harus bilangan bulat",
  "number.positive": "ID harus positif",
  "any.required": "ID wajib diisi",
});

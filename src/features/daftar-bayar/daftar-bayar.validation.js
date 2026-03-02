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
  pangkat: Joi.string().max(255).required().messages({
    "string.base": "Pangkat harus berupa teks",
    "string.max": "Pangkat maksimal 255 karakter",
    "any.required": "Pangkat wajib diisi",
  }),
  jabatan: Joi.string().max(255).required().messages({
    "string.base": "Jabatan harus berupa teks",
    "string.max": "Jabatan maksimal 255 karakter",
    "any.required": "Jabatan wajib diisi",
  }),
  unitKerja: Joi.string().max(255).required().messages({
    "string.base": "Unit kerja harus berupa teks",
    "string.max": "Unit kerja maksimal 255 karakter",
    "any.required": "Unit kerja wajib diisi",
  }),
  jumlahHari: Joi.number().integer().min(0).required().messages({
    "number.base": "Jumlah hari harus berupa angka",
    "number.integer": "Jumlah hari harus bilangan bulat",
    "number.min": "Jumlah hari tidak boleh negatif",
    "any.required": "Jumlah hari wajib diisi",
  }),
  transportPerHari: Joi.number().integer().min(0).required().messages({
    "number.base": "Transport per hari harus berupa angka",
    "number.integer": "Transport per hari harus bilangan bulat",
    "number.min": "Transport per hari tidak boleh negatif",
    "any.required": "Transport per hari wajib diisi",
  }),
  transportDiterima: Joi.number().integer().min(0).required().messages({
    "number.base": "Transport diterima harus berupa angka",
    "number.integer": "Transport diterima harus bilangan bulat",
    "number.min": "Transport diterima tidak boleh negatif",
    "any.required": "Transport diterima wajib diisi",
  }),
});

// Create hanya butuh suratPerintahId + tanggalDaftarBayar + statusJaldis
// Data lainnya diisi otomatis dari SuratPerintah
export const createSchema = Joi.object({
  suratPerintahId: Joi.number().integer().positive().required().messages({
    "number.base": "ID Surat Perintah harus berupa angka",
    "number.integer": "ID Surat Perintah harus bilangan bulat",
    "number.positive": "ID Surat Perintah harus positif",
    "any.required": "ID Surat Perintah wajib diisi",
  }),
  tanggalDaftarBayar: Joi.date().iso().required().messages({
    "date.base": "Tanggal daftar bayar tidak valid",
    "date.format": "Tanggal daftar bayar harus format ISO",
    "any.required": "Tanggal daftar bayar wajib diisi",
  }),
  statusJaldis: Joi.string().valid("DALAM_KOTA", "LUAR_KOTA").required().messages({
    "any.only": "Status jaldis harus DALAM_KOTA atau LUAR_KOTA",
    "any.required": "Status jaldis wajib diisi",
  }),
});

// Update bisa mengubah semua field
export const updateSchema = Joi.object({
  statusJaldis: Joi.string().valid("DALAM_KOTA", "LUAR_KOTA").messages({
    "any.only": "Status jaldis harus DALAM_KOTA atau LUAR_KOTA",
  }),
  namaKegiatan: Joi.string().max(255).messages({
    "string.base": "Nama kegiatan harus berupa teks",
    "string.max": "Nama kegiatan maksimal 255 karakter",
  }),
  tanggalDaftarBayar: Joi.date().iso().messages({
    "date.base": "Tanggal daftar bayar tidak valid",
    "date.format": "Tanggal daftar bayar harus format ISO",
  }),
  tanggalPelaksanaan: Joi.date().iso().messages({
    "date.base": "Tanggal pelaksanaan tidak valid",
    "date.format": "Tanggal pelaksanaan harus format ISO",
  }),
  tempatPelaksanaan: Joi.string().max(255).messages({
    "string.base": "Tempat pelaksanaan harus berupa teks",
    "string.max": "Tempat pelaksanaan maksimal 255 karakter",
  }),
  namaPPK: Joi.string().max(255).messages({
    "string.base": "Nama PPK harus berupa teks",
    "string.max": "Nama PPK maksimal 255 karakter",
  }),
  nipPPK: Joi.string().max(255).messages({
    "string.base": "NIP PPK harus berupa teks",
    "string.max": "NIP PPK maksimal 255 karakter",
  }),
  namaBendahara: Joi.string().max(255).messages({
    "string.base": "Nama bendahara harus berupa teks",
    "string.max": "Nama bendahara maksimal 255 karakter",
  }),
  nipBendahara: Joi.string().max(255).messages({
    "string.base": "NIP bendahara harus berupa teks",
    "string.max": "NIP bendahara maksimal 255 karakter",
  }),
  namaPembuat: Joi.string().max(255).messages({
    "string.base": "Nama pembuat harus berupa teks",
    "string.max": "Nama pembuat maksimal 255 karakter",
  }),
  nipPembuat: Joi.string().max(255).messages({
    "string.base": "NIP pembuat harus berupa teks",
    "string.max": "NIP pembuat maksimal 255 karakter",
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

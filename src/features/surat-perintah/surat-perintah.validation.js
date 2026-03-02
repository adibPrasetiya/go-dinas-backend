import Joi from "joi";

const pesertaSchema = Joi.object({
  nama: Joi.string().max(255).required().messages({
    "string.empty": "Nama peserta tidak boleh kosong",
    "string.max": "Nama peserta maksimal 255 karakter",
    "any.required": "Nama peserta wajib diisi",
  }),
  nip: Joi.string().max(255).required().messages({
    "string.empty": "NIP peserta tidak boleh kosong",
    "string.max": "NIP peserta maksimal 255 karakter",
    "any.required": "NIP peserta wajib diisi",
  }),
  pangkat: Joi.string().max(255).required().messages({
    "string.empty": "Pangkat peserta tidak boleh kosong",
    "string.max": "Pangkat peserta maksimal 255 karakter",
    "any.required": "Pangkat peserta wajib diisi",
  }),
  jabatan: Joi.string().max(255).required().messages({
    "string.empty": "Jabatan peserta tidak boleh kosong",
    "string.max": "Jabatan peserta maksimal 255 karakter",
    "any.required": "Jabatan peserta wajib diisi",
  }),
  unitKerja: Joi.string().max(255).required().messages({
    "string.empty": "Unit kerja peserta tidak boleh kosong",
    "string.max": "Unit kerja peserta maksimal 255 karakter",
    "any.required": "Unit kerja peserta wajib diisi",
  }),
});

const createSchema = Joi.object({
  nomorSP: Joi.string().max(255).required().messages({
    "string.empty": "Nomor SP tidak boleh kosong",
    "string.max": "Nomor SP maksimal 255 karakter",
    "any.required": "Nomor SP wajib diisi",
  }),

  tanggalSP: Joi.date().iso().required().messages({
    "date.base": "Tanggal SP tidak valid",
    "date.format": "Format tanggal SP harus ISO 8601",
    "any.required": "Tanggal SP wajib diisi",
  }),

  namaKegiatan: Joi.string().max(255).required().messages({
    "string.empty": "Nama kegiatan tidak boleh kosong",
    "string.max": "Nama kegiatan maksimal 255 karakter",
    "any.required": "Nama kegiatan wajib diisi",
  }),

  pakaiMAK: Joi.boolean().required().messages({
    "boolean.base": "Pakai MAK harus berupa boolean",
    "any.required": "Pakai MAK wajib diisi",
  }),

  nomorMAK: Joi.string().max(255).allow(null, "").optional().messages({
    "string.max": "Nomor MAK maksimal 255 karakter",
  }),

  pakaiUndangan: Joi.boolean().required().messages({
    "boolean.base": "Pakai undangan harus berupa boolean",
    "any.required": "Pakai undangan wajib diisi",
  }),

  nomorUndangan: Joi.string().max(255).allow(null, "").optional().messages({
    "string.max": "Nomor undangan maksimal 255 karakter",
  }),

  tanggalUndangan: Joi.date().iso().allow(null).optional().messages({
    "date.base": "Tanggal undangan tidak valid",
    "date.format": "Format tanggal undangan harus ISO 8601",
  }),

  perihalUndangan: Joi.string().max(500).allow(null, "").optional().messages({
    "string.max": "Perihal undangan maksimal 500 karakter",
  }),

  pengundang: Joi.string().max(255).allow(null, "").optional().messages({
    "string.max": "Pengundang maksimal 255 karakter",
  }),

  instansiPengundang: Joi.string().max(255).allow(null, "").optional().messages({
    "string.max": "Instansi pengundang maksimal 255 karakter",
  }),

  tanggalKegiatanMulai: Joi.date().iso().required().messages({
    "date.base": "Tanggal kegiatan mulai tidak valid",
    "date.format": "Format tanggal kegiatan mulai harus ISO 8601",
    "any.required": "Tanggal kegiatan mulai wajib diisi",
  }),

  tanggalKegiatanSelesai: Joi.date().iso().required().messages({
    "date.base": "Tanggal kegiatan selesai tidak valid",
    "date.format": "Format tanggal kegiatan selesai harus ISO 8601",
    "any.required": "Tanggal kegiatan selesai wajib diisi",
  }),

  kotaKegiatan: Joi.string().max(255).required().messages({
    "string.empty": "Kota kegiatan tidak boleh kosong",
    "string.max": "Kota kegiatan maksimal 255 karakter",
    "any.required": "Kota kegiatan wajib diisi",
  }),

  provinsiKegiatan: Joi.string().max(255).required().messages({
    "string.empty": "Provinsi kegiatan tidak boleh kosong",
    "string.max": "Provinsi kegiatan maksimal 255 karakter",
    "any.required": "Provinsi kegiatan wajib diisi",
  }),

  peserta: Joi.array().items(pesertaSchema).min(1).required().messages({
    "array.base": "Peserta harus berupa array",
    "array.min": "Minimal 1 peserta harus diisi",
    "any.required": "Peserta wajib diisi",
  }),
});

const updateSchema = Joi.object({
  nomorSP: Joi.string().max(255).messages({
    "string.empty": "Nomor SP tidak boleh kosong",
    "string.max": "Nomor SP maksimal 255 karakter",
  }),

  tanggalSP: Joi.date().iso().messages({
    "date.base": "Tanggal SP tidak valid",
  }),

  namaKegiatan: Joi.string().max(255).messages({
    "string.empty": "Nama kegiatan tidak boleh kosong",
    "string.max": "Nama kegiatan maksimal 255 karakter",
  }),

  pakaiMAK: Joi.boolean(),
  nomorMAK: Joi.string().max(255).allow(null, ""),

  pakaiUndangan: Joi.boolean(),
  nomorUndangan: Joi.string().max(255).allow(null, ""),
  tanggalUndangan: Joi.date().iso().allow(null),
  perihalUndangan: Joi.string().max(500).allow(null, ""),
  pengundang: Joi.string().max(255).allow(null, ""),
  instansiPengundang: Joi.string().max(255).allow(null, ""),

  tanggalKegiatanMulai: Joi.date().iso(),
  tanggalKegiatanSelesai: Joi.date().iso(),

  kotaKegiatan: Joi.string().max(255).messages({
    "string.empty": "Kota kegiatan tidak boleh kosong",
  }),

  provinsiKegiatan: Joi.string().max(255).messages({
    "string.empty": "Provinsi kegiatan tidak boleh kosong",
  }),

  peserta: Joi.array().items(pesertaSchema).min(1).messages({
    "array.min": "Minimal 1 peserta harus diisi",
  }),
})
  .min(1)
  .messages({
    "object.min": "Minimal satu field harus diisi untuk update",
  });

const idSchema = Joi.number().integer().positive().required().messages({
  "number.base": "ID harus berupa angka",
  "number.integer": "ID harus berupa bilangan bulat",
  "number.positive": "ID harus berupa bilangan positif",
  "any.required": "ID wajib diisi",
});

export { createSchema, updateSchema, idSchema };

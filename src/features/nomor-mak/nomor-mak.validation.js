import Joi from "joi";

const createSchema = Joi.object({
  nomor: Joi.string().max(255).required().messages({
    "string.empty": "Nomor MAK tidak boleh kosong",
    "string.max": "Nomor MAK maksimal 255 karakter",
    "any.required": "Nomor MAK wajib diisi",
  }),

  kegiatan: Joi.string().max(255).required().messages({
    "string.empty": "Kegiatan tidak boleh kosong",
    "string.max": "Kegiatan maksimal 255 karakter",
    "any.required": "Kegiatan wajib diisi",
  }),

  keterangan: Joi.string().max(500).required().messages({
    "string.empty": "Keterangan tidak boleh kosong",
    "string.max": "Keterangan maksimal 500 karakter",
    "any.required": "Keterangan wajib diisi",
  }),
});

const updateSchema = Joi.object({
  nomor: Joi.string().max(255).messages({
    "string.empty": "Nomor MAK tidak boleh kosong",
    "string.max": "Nomor MAK maksimal 255 karakter",
  }),

  kegiatan: Joi.string().max(255).messages({
    "string.empty": "Kegiatan tidak boleh kosong",
    "string.max": "Kegiatan maksimal 255 karakter",
  }),

  keterangan: Joi.string().max(500).messages({
    "string.empty": "Keterangan tidak boleh kosong",
    "string.max": "Keterangan maksimal 500 karakter",
  }),
})
  .min(1)
  .messages({
    "object.min": "Minimal satu field harus diisi untuk update",
  });

export { createSchema, updateSchema };

import Joi from "joi";

export const createSchema = Joi.object({
  namaSatker: Joi.string().max(255).required().messages({
    "string.empty": "Nama satker tidak boleh kosong",
    "string.max": "Nama satker maksimal 255 karakter",
    "any.required": "Nama satker wajib diisi",
  }),
  kodeSatker: Joi.string().max(50).required().messages({
    "string.empty": "Kode satker tidak boleh kosong",
    "string.max": "Kode satker maksimal 50 karakter",
    "any.required": "Kode satker wajib diisi",
  }),
  rekeningBendahara: Joi.string().max(100).required().messages({
    "string.empty": "Rekening bendahara tidak boleh kosong",
    "string.max": "Rekening bendahara maksimal 100 karakter",
    "any.required": "Rekening bendahara wajib diisi",
  }),
});

export const updateSchema = Joi.object({
  namaSatker: Joi.string().max(255).messages({
    "string.empty": "Nama satker tidak boleh kosong",
    "string.max": "Nama satker maksimal 255 karakter",
  }),
  kodeSatker: Joi.string().max(50).messages({
    "string.empty": "Kode satker tidak boleh kosong",
    "string.max": "Kode satker maksimal 50 karakter",
  }),
  rekeningBendahara: Joi.string().max(100).messages({
    "string.empty": "Rekening bendahara tidak boleh kosong",
    "string.max": "Rekening bendahara maksimal 100 karakter",
  }),
})
  .min(1)
  .messages({
    "object.min": "Minimal satu field harus diisi untuk update",
  });

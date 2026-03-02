import Joi from "joi";

export const createSchema = Joi.object({
  nama: Joi.string().max(255).required().messages({
    "string.empty": "Nama tidak boleh kosong",
    "string.max": "Nama maksimal 255 karakter",
    "any.required": "Nama wajib diisi",
  }),
  nip: Joi.string().max(255).required().messages({
    "string.empty": "NIP tidak boleh kosong",
    "string.max": "NIP maksimal 255 karakter",
    "any.required": "NIP wajib diisi",
  }),
  status: Joi.string().valid("PPK", "BENDAHARA").required().messages({
    "any.only": "Status harus PPK atau BENDAHARA",
    "any.required": "Status wajib diisi",
  }),
});

export const updateSchema = Joi.object({
  nama: Joi.string().max(255).messages({
    "string.empty": "Nama tidak boleh kosong",
    "string.max": "Nama maksimal 255 karakter",
  }),
  nip: Joi.string().max(255).messages({
    "string.empty": "NIP tidak boleh kosong",
    "string.max": "NIP maksimal 255 karakter",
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

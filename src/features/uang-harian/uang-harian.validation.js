import Joi from "joi";

const createSchema = Joi.object({
  provinsi: Joi.string().max(255).required().messages({
    "string.empty": "Provinsi tidak boleh kosong",
    "string.max": "Provinsi maksimal 255 karakter",
    "any.required": "Provinsi wajib diisi",
  }),

  dalamKota: Joi.number().integer().positive().required().messages({
    "number.base": "Uang harian dalam kota harus berupa angka",
    "number.integer": "Uang harian dalam kota harus berupa bilangan bulat",
    "number.positive": "Uang harian dalam kota harus bernilai positif",
    "any.required": "Uang harian dalam kota wajib diisi",
  }),

  luarKota: Joi.number().integer().positive().required().messages({
    "number.base": "Uang harian luar kota harus berupa angka",
    "number.integer": "Uang harian luar kota harus berupa bilangan bulat",
    "number.positive": "Uang harian luar kota harus bernilai positif",
    "any.required": "Uang harian luar kota wajib diisi",
  }),
});

const updateSchema = Joi.object({
  provinsi: Joi.string().max(255).messages({
    "string.empty": "Provinsi tidak boleh kosong",
    "string.max": "Provinsi maksimal 255 karakter",
  }),

  dalamKota: Joi.number().integer().positive().messages({
    "number.base": "Uang harian dalam kota harus berupa angka",
    "number.integer": "Uang harian dalam kota harus berupa bilangan bulat",
    "number.positive": "Uang harian dalam kota harus bernilai positif",
  }),

  luarKota: Joi.number().integer().positive().messages({
    "number.base": "Uang harian luar kota harus berupa angka",
    "number.integer": "Uang harian luar kota harus berupa bilangan bulat",
    "number.positive": "Uang harian luar kota harus bernilai positif",
  }),
})
  .min(1)
  .messages({
    "object.min": "Minimal satu field harus diisi untuk update",
  });

export { createSchema, updateSchema };

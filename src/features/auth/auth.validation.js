import Joi from "joi";

const loginSchema = Joi.object({
  username: Joi.string().max(255).required().messages({
    "string.empty": "Username tidak boleh kosong",
    "string.max": "Username maksimal 255 karakter",
    "any.required": "Username wajib diisi",
  }),

  password: Joi.string().max(255).required().messages({
    "string.empty": "Password tidak boleh kosong",
    "string.max": "Password maksimal 255 karakter",
    "any.required": "Password wajib diisi",
  }),
});

const registerSchema = Joi.object({
  username: Joi.string()
    .min(3)
    .max(255)
    .pattern(/^[a-zA-Z0-9_]+$/)
    .required()
    .messages({
      "string.empty": "Username tidak boleh kosong",
      "string.min": "Username minimal 3 karakter",
      "string.max": "Username maksimal 255 karakter",
      "string.pattern.base":
        "Username hanya boleh berisi huruf, angka, dan underscore",
      "any.required": "Username wajib diisi",
    }),

  nama: Joi.string().min(2).max(255).required().messages({
    "string.empty": "Nama tidak boleh kosong",
    "string.min": "Nama minimal 2 karakter",
    "string.max": "Nama maksimal 255 karakter",
    "any.required": "Nama wajib diisi",
  }),

  email: Joi.string().email().max(255).required().messages({
    "string.empty": "Email tidak boleh kosong",
    "string.email": "Format email tidak valid",
    "string.max": "Email maksimal 255 karakter",
    "any.required": "Email wajib diisi",
  }),

  nip: Joi.string().pattern(/^\d+$/).max(255).required().messages({
    "string.empty": "NIP tidak boleh kosong",
    "string.pattern.base": "NIP hanya boleh berisi angka",
    "string.max": "NIP maksimal 255 karakter",
    "any.required": "NIP wajib diisi",
  }),

  pangkat: Joi.string().max(255).required().messages({
    "string.empty": "Pangkat tidak boleh kosong",
    "string.max": "Pangkat maksimal 255 karakter",
    "any.required": "Pangkat wajib diisi",
  }),

  jabatan: Joi.string().max(255).required().messages({
    "string.empty": "Jabatan tidak boleh kosong",
    "string.max": "Jabatan maksimal 255 karakter",
    "any.required": "Jabatan wajib diisi",
  }),

  unitKerja: Joi.string().max(255).required().messages({
    "string.empty": "Unit kerja tidak boleh kosong",
    "string.max": "Unit kerja maksimal 255 karakter",
    "any.required": "Unit kerja wajib diisi",
  }),

  password: Joi.string()
    .min(8)
    .max(255)
    .pattern(
      /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&#^()_\-+=])[A-Za-z\d@$!%*?&#^()_\-+=]+$/,
    )
    .required()
    .messages({
      "string.empty": "Password tidak boleh kosong",
      "string.min": "Password minimal 8 karakter",
      "string.max": "Password maksimal 255 karakter",
      "string.pattern.base":
        "Password harus mengandung minimal 1 huruf kecil, 1 huruf kapital, 1 angka, dan 1 karakter spesial (@$!%*?&#^()_-+=)",
      "any.required": "Password wajib diisi",
    }),
});

const totpCodeSchema = Joi.object({
  code: Joi.string()
    .length(6)
    .pattern(/^\d{6}$/)
    .required()
    .messages({
      "string.empty":        "Kode TOTP tidak boleh kosong",
      "string.length":       "Kode TOTP harus 6 digit",
      "string.pattern.base": "Kode TOTP hanya boleh berisi angka",
      "any.required":        "Kode TOTP wajib diisi",
    }),
});

export { loginSchema, registerSchema, totpCodeSchema };

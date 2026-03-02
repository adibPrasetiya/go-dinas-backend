import Joi from "joi";

const profileFields = {
  nama: Joi.string().min(2).max(255).messages({
    "string.empty": "Nama tidak boleh kosong",
    "string.min": "Nama minimal 2 karakter",
    "string.max": "Nama maksimal 255 karakter",
  }),

  email: Joi.string().email().max(255).messages({
    "string.empty": "Email tidak boleh kosong",
    "string.email": "Format email tidak valid",
    "string.max": "Email maksimal 255 karakter",
  }),

  nip: Joi.string().pattern(/^\d+$/).max(255).messages({
    "string.empty": "NIP tidak boleh kosong",
    "string.pattern.base": "NIP hanya boleh berisi angka",
    "string.max": "NIP maksimal 255 karakter",
  }),

  pangkat: Joi.string().max(255).messages({
    "string.empty": "Pangkat tidak boleh kosong",
    "string.max": "Pangkat maksimal 255 karakter",
  }),

  jabatan: Joi.string().max(255).messages({
    "string.empty": "Jabatan tidak boleh kosong",
    "string.max": "Jabatan maksimal 255 karakter",
  }),

  unitKerja: Joi.string().max(255).messages({
    "string.empty": "Unit kerja tidak boleh kosong",
    "string.max": "Unit kerja maksimal 255 karakter",
  }),
};

const passwordField = Joi.string()
  .min(8)
  .max(255)
  .pattern(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&#^()_\-+=])[A-Za-z\d@$!%*?&#^()_\-+=]+$/)
  .messages({
    "string.empty": "Password tidak boleh kosong",
    "string.min": "Password minimal 8 karakter",
    "string.max": "Password maksimal 255 karakter",
    "string.pattern.base":
      "Password harus mengandung minimal 1 huruf kecil, 1 huruf kapital, 1 angka, dan 1 karakter spesial (@$!%*?&#^()_-+=)",
  });

// Untuk admin: boleh update semua field termasuk password dan role
const updateSchema = Joi.object({
  ...profileFields,
  password: passwordField,
  role: Joi.string().valid("ADMIN", "USER").messages({
    "any.only": "Role harus ADMIN atau USER",
  }),
})
  .min(1)
  .messages({ "object.min": "Minimal satu field harus diisi" });

// Untuk self-update: hanya boleh update data profil, tidak bisa ubah password/role
const updateMeSchema = Joi.object({ ...profileFields })
  .min(1)
  .messages({ "object.min": "Minimal satu field harus diisi" });

// Untuk ganti password: wajib verifikasi password lama dan kode TOTP
const changePasswordSchema = Joi.object({
  currentPassword: Joi.string().max(255).required().messages({
    "string.empty": "Password lama tidak boleh kosong",
    "string.max": "Password lama maksimal 255 karakter",
    "any.required": "Password lama wajib diisi",
  }),

  newPassword: passwordField.required().messages({
    "any.required": "Password baru wajib diisi",
  }),

  totpCode: Joi.string()
    .length(6)
    .pattern(/^\d{6}$/)
    .required()
    .messages({
      "string.empty": "Kode TOTP tidak boleh kosong",
      "string.length": "Kode TOTP harus 6 digit",
      "string.pattern.base": "Kode TOTP hanya boleh berisi angka",
      "any.required": "Kode TOTP wajib diisi",
    }),
});

export { updateSchema, updateMeSchema, changePasswordSchema };

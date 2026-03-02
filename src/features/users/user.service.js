import { OTP } from "otplib";
import { prismaClient } from "../../core/app/database.js";
import { NotFoundError } from "../../error/not-found.error.js";
import { ConflictError } from "../../error/conflict.error.js";
import { UnauthorizedError } from "../../error/unauthorized.error.js";
import { hash, compare } from "../../utils/password.utils.js";
import { validate } from "../../utils/validator.utils.js";
import { updateSchema, updateMeSchema, changePasswordSchema } from "./user.validation.js";

const otp = new OTP();

const SAFE_SELECT = {
  username:    true,
  nama:        true,
  email:       true,
  nip:         true,
  pangkat:     true,
  jabatan:     true,
  unitKerja:   true,
  isVerified:  true,
  role:        true,
  totpEnabled: true,
  createdAt:   true,
  updatedAt:   true,
  // password dan totpSecret tidak diekspos
};

const search = async ({ q, page, limit }) => {
  const take = limit;
  const skip = (page - 1) * limit;

  const where = q
    ? {
        OR: [
          { nama: { contains: q } },
          { nip: { contains: q } },
          { username: { contains: q } },
        ],
      }
    : {};

  const [data, total] = await prismaClient.$transaction([
    prismaClient.users.findMany({
      where,
      select: SAFE_SELECT,
      orderBy: { nama: "asc" },
      skip,
      take,
    }),
    prismaClient.users.count({ where }),
  ]);

  return {
    message: "Berhasil mengambil data pengguna",
    data,
    pagination: {
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    },
  };
};

const getByUsername = async (username) => {
  const data = await prismaClient.users.findUnique({
    where: { username },
    select: SAFE_SELECT,
  });

  if (!data) {
    throw new NotFoundError(`Pengguna ${username} tidak ditemukan`);
  }

  return { message: "Berhasil mengambil data pengguna", data };
};

const update = async (username, reqBody) => {
  reqBody = validate(updateSchema, reqBody);

  const existing = await prismaClient.users.findUnique({ where: { username } });
  if (!existing) {
    throw new NotFoundError(`Pengguna ${username} tidak ditemukan`);
  }

  if (reqBody.email && reqBody.email !== existing.email) {
    const dup = await prismaClient.users.findUnique({ where: { email: reqBody.email } });
    if (dup) throw new ConflictError(`Email ${reqBody.email} sudah digunakan`);
  }

  if (reqBody.nip && reqBody.nip !== existing.nip) {
    const dup = await prismaClient.users.findUnique({ where: { nip: reqBody.nip } });
    if (dup) throw new ConflictError(`NIP ${reqBody.nip} sudah digunakan`);
  }

  const updateData = { ...reqBody };
  if (reqBody.password) {
    updateData.password = await hash(reqBody.password);
  }

  const data = await prismaClient.users.update({
    where: { username },
    data: updateData,
    select: SAFE_SELECT,
  });

  return { message: "Data pengguna berhasil diperbarui", data };
};

const remove = async (username) => {
  const existing = await prismaClient.users.findUnique({ where: { username } });
  if (!existing) {
    throw new NotFoundError(`Pengguna ${username} tidak ditemukan`);
  }

  await prismaClient.users.delete({ where: { username } });

  return { message: "Pengguna berhasil dihapus" };
};

const verifyUser = async (username) => {
  const existing = await prismaClient.users.findUnique({ where: { username } });
  if (!existing) throw new NotFoundError(`Pengguna ${username} tidak ditemukan`);

  const data = await prismaClient.users.update({
    where: { username },
    data:  { isVerified: true },
    select: SAFE_SELECT,
  });

  return { message: `Pengguna ${username} berhasil diverifikasi`, data };
};

const resetTotp = async (username) => {
  const existing = await prismaClient.users.findUnique({ where: { username } });
  if (!existing) throw new NotFoundError(`Pengguna ${username} tidak ditemukan`);

  await prismaClient.users.update({
    where: { username },
    data:  { totpEnabled: false, totpSecret: null },
  });

  return {
    message: `Autentikator pengguna ${username} berhasil direset. Pengguna perlu mengatur ulang autentikator pada login berikutnya.`,
  };
};

const updateMe = async (username, reqBody) => {
  reqBody = validate(updateMeSchema, reqBody);

  const existing = await prismaClient.users.findUnique({ where: { username } });
  if (!existing) throw new NotFoundError(`Pengguna ${username} tidak ditemukan`);

  if (reqBody.email && reqBody.email !== existing.email) {
    const dup = await prismaClient.users.findUnique({ where: { email: reqBody.email } });
    if (dup) throw new ConflictError(`Email ${reqBody.email} sudah digunakan`);
  }

  if (reqBody.nip && reqBody.nip !== existing.nip) {
    const dup = await prismaClient.users.findUnique({ where: { nip: reqBody.nip } });
    if (dup) throw new ConflictError(`NIP ${reqBody.nip} sudah digunakan`);
  }

  const data = await prismaClient.users.update({
    where: { username },
    data: reqBody,
    select: SAFE_SELECT,
  });

  return { message: "Profil berhasil diperbarui", data };
};

const changePassword = async (username, reqBody) => {
  reqBody = validate(changePasswordSchema, reqBody);

  const user = await prismaClient.users.findUnique({ where: { username } });
  if (!user) throw new NotFoundError(`Pengguna ${username} tidak ditemukan`);

  const passwordMatch = await compare(reqBody.currentPassword, user.password);
  if (!passwordMatch) throw new UnauthorizedError("Password lama tidak sesuai");

  if (user.totpEnabled) {
    const { valid } = await otp.verify({ secret: user.totpSecret, token: reqBody.totpCode });
    if (!valid) throw new UnauthorizedError("Kode TOTP tidak valid");
  }

  const hashedNew = await hash(reqBody.newPassword);
  await prismaClient.users.update({
    where: { username },
    data: { password: hashedNew },
  });

  return { message: "Password berhasil diubah" };
};

export default { search, getByUsername, update, updateMe, changePassword, remove, verifyUser, resetTotp };

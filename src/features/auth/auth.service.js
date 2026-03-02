import crypto from "crypto";
import { OTP } from "otplib";
import QRCode from "qrcode";
import { prismaClient } from "../../core/app/database.js";
import { UnauthorizedError } from "../../error/unauthorized.error.js";
import { ForbiddenError } from "../../error/forbidden.error.js";
import { ConflictError } from "../../error/conflict.error.js";
import { compare, hash } from "../../utils/password.utils.js";
import {
  generateAccessToken,
  generatePreAuthToken,
  verifyPreAuthToken,
} from "../../utils/token.utils.js";
import { validate } from "../../utils/validator.utils.js";
import { REFRESH_TOKEN_EXPIRY_DAYS, TOTP_ISSUER } from "../../core/config/constant.js";
import { loginSchema, registerSchema, totpCodeSchema } from "./auth.validation.js";

const otp = new OTP();

// ── Helpers ────────────────────────────────────────────────────────────────────

/**
 * Issue access + refresh tokens for a user yang sudah terautentikasi penuh.
 * Menghapus password dan totpSecret dari respons.
 */
const issueTokens = async (user) => {
  const accessToken = generateAccessToken(user.username, user.role);
  const refreshToken = crypto.randomUUID();

  const expiresAt = new Date();
  expiresAt.setDate(expiresAt.getDate() + REFRESH_TOKEN_EXPIRY_DAYS);

  await prismaClient.refreshTokens.create({
    data: { token: refreshToken, username: user.username, expiresAt },
  });

  const { password, totpSecret, ...safeUser } = user;

  return { message: "Login berhasil", accessToken, refreshToken, user: safeUser };
};

// ── Registration ───────────────────────────────────────────────────────────────

const registration = async (reqBody) => {
  reqBody = validate(registerSchema, reqBody);

  const existingUsername = await prismaClient.users.findUnique({
    where: { username: reqBody.username },
  });
  if (existingUsername) throw new ConflictError(`Username ${reqBody.username} sudah digunakan`);

  const existingEmail = await prismaClient.users.findUnique({
    where: { email: reqBody.email },
  });
  if (existingEmail) throw new ConflictError(`Email ${reqBody.email} sudah digunakan`);

  const existingNip = await prismaClient.users.findUnique({
    where: { nip: reqBody.nip },
  });
  if (existingNip) throw new ConflictError(`NIP ${reqBody.nip} sudah digunakan`);

  const hashedPassword = await hash(reqBody.password);

  const user = await prismaClient.users.create({
    data: {
      username: reqBody.username,
      nama:     reqBody.nama,
      email:    reqBody.email,
      nip:      reqBody.nip,
      pangkat:  reqBody.pangkat,
      jabatan:  reqBody.jabatan,
      unitKerja: reqBody.unitKerja,
      password: hashedPassword,
    },
    select: {
      username:   true,
      nama:       true,
      email:      true,
      pangkat:    true,
      jabatan:    true,
      unitKerja:  true,
      isVerified: true,
      role:       true,
      createdAt:  true,
      updatedAt:  true,
    },
  });

  return { message: "Registrasi user berhasil", data: user };
};

// ── Login — Step 1: validasi kredensial ───────────────────────────────────────

const login = async (reqBody) => {
  reqBody = validate(loginSchema, reqBody);

  const user = await prismaClient.users.findUnique({
    where: { username: reqBody.username },
  });
  if (!user) throw new UnauthorizedError("Username atau password salah");

  const passwordMatch = await compare(reqBody.password, user.password);
  if (!passwordMatch) throw new UnauthorizedError("Username atau password salah");

  if (!user.isVerified) {
    throw new ForbiddenError(
      "Akun belum diverifikasi. Hubungi administrator untuk mengaktifkan akun Anda."
    );
  }

  // TOTP belum dikonfigurasi → buat pre-auth token berisi secret sementara
  if (!user.totpEnabled) {
    const secret = await otp.generateSecret();
    const preAuthToken = generatePreAuthToken({
      sub:    user.username,
      type:   "setup",
      secret: secret,
    });
    return { status: "totp_setup_required", preAuthToken };
  }

  // TOTP sudah dikonfigurasi → minta kode TOTP
  const preAuthToken = generatePreAuthToken({
    sub:  user.username,
    type: "verify",
  });
  return { status: "totp_required", preAuthToken };
};

// ── Login — Step 2a: ambil QR code untuk setup ────────────────────────────────

const getQrCode = async (preAuthToken) => {
  let payload;
  try {
    payload = verifyPreAuthToken(preAuthToken);
  } catch {
    throw new UnauthorizedError("Token tidak valid atau sudah kadaluarsa");
  }

  if (payload.type !== "setup") {
    throw new UnauthorizedError("Token tidak valid untuk operasi ini");
  }

  const otpAuthUri = otp.generateURI({ issuer: TOTP_ISSUER, label: payload.sub, secret: payload.secret });
  const qrCodeUrl = await QRCode.toDataURL(otpAuthUri);

  return { qrCodeUrl, secret: payload.secret };
};

// ── Login — Step 2b: konfirmasi setup TOTP dengan kode pertama ────────────────

const confirmTotpSetup = async (preAuthToken, reqBody) => {
  reqBody = validate(totpCodeSchema, reqBody);

  let payload;
  try {
    payload = verifyPreAuthToken(preAuthToken);
  } catch {
    throw new UnauthorizedError("Token tidak valid atau sudah kadaluarsa");
  }

  if (payload.type !== "setup") {
    throw new UnauthorizedError("Token tidak valid untuk operasi ini");
  }

  const { valid: isValid } = await otp.verify({ secret: payload.secret, token: reqBody.code });
  if (!isValid) throw new UnauthorizedError("Kode TOTP tidak valid");

  // Simpan secret ke DB dan aktifkan TOTP
  const user = await prismaClient.users.update({
    where: { username: payload.sub },
    data:  { totpSecret: payload.secret, totpEnabled: true },
  });

  return issueTokens(user);
};

// ── Login — Step 2c: verifikasi kode TOTP yang sudah dikonfigurasi ────────────

const verifyTotp = async (preAuthToken, reqBody) => {
  reqBody = validate(totpCodeSchema, reqBody);

  let payload;
  try {
    payload = verifyPreAuthToken(preAuthToken);
  } catch {
    throw new UnauthorizedError("Token tidak valid atau sudah kadaluarsa");
  }

  if (payload.type !== "verify") {
    throw new UnauthorizedError("Token tidak valid untuk operasi ini");
  }

  const user = await prismaClient.users.findUnique({
    where: { username: payload.sub },
  });
  if (!user || !user.totpEnabled || !user.totpSecret) {
    throw new UnauthorizedError("Token tidak valid");
  }

  const { valid: isValid } = await otp.verify({ secret: user.totpSecret, token: reqBody.code });
  if (!isValid) throw new UnauthorizedError("Kode TOTP tidak valid");

  return issueTokens(user);
};

// ── Refresh access token ───────────────────────────────────────────────────────

const refresh = async (refreshToken) => {
  if (!refreshToken) throw new UnauthorizedError("Refresh token tidak ditemukan");

  const tokenRecord = await prismaClient.refreshTokens.findUnique({
    where: { token: refreshToken },
  });
  if (!tokenRecord) throw new UnauthorizedError("Refresh token tidak valid");

  if (tokenRecord.expiresAt < new Date()) {
    await prismaClient.refreshTokens.delete({ where: { token: refreshToken } });
    throw new UnauthorizedError("Refresh token sudah kadaluarsa");
  }

  // Ambil role user terbaru untuk disertakan di access token baru
  const user = await prismaClient.users.findUnique({
    where:  { username: tokenRecord.username },
    select: { username: true, role: true },
  });

  const accessToken = generateAccessToken(tokenRecord.username, user?.role ?? "USER");
  return { message: "Refresh token berhasil", accessToken };
};

// ── Logout ─────────────────────────────────────────────────────────────────────

const logout = async (refreshToken) => {
  if (!refreshToken) return;
  await prismaClient.refreshTokens.deleteMany({ where: { token: refreshToken } });
  return { message: "Logout berhasil" };
};

export default {
  registration,
  login,
  getQrCode,
  confirmTotpSetup,
  verifyTotp,
  refresh,
  logout,
};

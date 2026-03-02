import authService from "./auth.service.js";

const ACCESS_TOKEN_MAX_AGE  = 15 * 60 * 1000;           // 15 menit
const REFRESH_TOKEN_MAX_AGE = 7 * 24 * 60 * 60 * 1000;  // 7 hari
const PRE_AUTH_MAX_AGE      = 5 * 60 * 1000;            // 5 menit

function setAuthCookies(res, accessToken, refreshToken) {
  res.cookie("access_token", accessToken, {
    httpOnly: true,
    sameSite: "strict",
    maxAge:   ACCESS_TOKEN_MAX_AGE,
  });
  res.cookie("refresh_token", refreshToken, {
    httpOnly: true,
    sameSite: "strict",
    maxAge:   REFRESH_TOKEN_MAX_AGE,
  });
}

// ── Registrasi ────────────────────────────────────────────────────────────────

const registration = async (req, res, next) => {
  try {
    const { message, data } = await authService.registration(req.body);
    res.status(201).json({ data, message }).end();
  } catch (error) {
    next(error);
  }
};

// ── Login Step 1: validasi username + password ────────────────────────────────
// Response: { status: "totp_setup_required" | "totp_required" }
// Cookie:   pre_auth_token (httpOnly, 5 menit)

const login = async (req, res, next) => {
  try {
    const { status, preAuthToken } = await authService.login(req.body);

    res.cookie("pre_auth_token", preAuthToken, {
      httpOnly: true,
      sameSite: "strict",
      maxAge:   PRE_AUTH_MAX_AGE,
    });

    res.status(200).json({ status });
  } catch (error) {
    next(error);
  }
};

// ── Login Step 2a: ambil QR code untuk setup Google Authenticator ─────────────
// Membutuhkan: pre_auth_token cookie (type: "setup")

const getQrCode = async (req, res, next) => {
  try {
    const preAuthToken = req.cookies.pre_auth_token;
    const { qrCodeUrl, secret } = await authService.getQrCode(preAuthToken);
    res.status(200).json({ qrCodeUrl, secret });
  } catch (error) {
    next(error);
  }
};

// ── Login Step 2b: konfirmasi setup TOTP dengan kode pertama ─────────────────
// Membutuhkan: pre_auth_token cookie (type: "setup"), body: { code }
// Jika berhasil: simpan secret ke DB, issue access + refresh token

const setupTotp = async (req, res, next) => {
  try {
    const preAuthToken = req.cookies.pre_auth_token;
    const { message, accessToken, refreshToken, user } =
      await authService.confirmTotpSetup(preAuthToken, req.body);

    res.clearCookie("pre_auth_token");
    setAuthCookies(res, accessToken, refreshToken);
    res.status(200).json({ message, data: user });
  } catch (error) {
    next(error);
  }
};

// ── Login Step 2c: verifikasi kode TOTP (login normal setelah setup) ──────────
// Membutuhkan: pre_auth_token cookie (type: "verify"), body: { code }

const verifyTotp = async (req, res, next) => {
  try {
    const preAuthToken = req.cookies.pre_auth_token;
    const { message, accessToken, refreshToken, user } =
      await authService.verifyTotp(preAuthToken, req.body);

    res.clearCookie("pre_auth_token");
    setAuthCookies(res, accessToken, refreshToken);
    res.status(200).json({ message, data: user });
  } catch (error) {
    next(error);
  }
};

// ── Refresh access token ───────────────────────────────────────────────────────

const refresh = async (req, res, next) => {
  try {
    const refreshToken = req.cookies.refresh_token;
    const { message, accessToken } = await authService.refresh(refreshToken);

    res.cookie("access_token", accessToken, {
      httpOnly: true,
      sameSite: "strict",
      maxAge:   ACCESS_TOKEN_MAX_AGE,
    });

    res.status(200).json({ message });
  } catch (error) {
    next(error);
  }
};

// ── Logout ─────────────────────────────────────────────────────────────────────

const logout = async (req, res, next) => {
  try {
    const refreshToken = req.cookies.refresh_token;
    const { message } = await authService.logout(refreshToken);

    res.clearCookie("access_token");
    res.clearCookie("refresh_token");
    res.status(200).json({ message });
  } catch (error) {
    next(error);
  }
};

export default { registration, login, getQrCode, setupTotp, verifyTotp, refresh, logout };

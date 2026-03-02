import { Router } from "express";
import dashboardController from "../../features/dashboard/dashboard.controller.js";
import authController from "../../features/auth/auth.controller.js";
import userController from "../../features/users/user.controller.js";
import uangHarianController from "../../features/uang-harian/uang-harian.controller.js";
import nomorMAKController from "../../features/nomor-mak/nomor-mak.controller.js";
import suratPerintahController from "../../features/surat-perintah/surat-perintah.controller.js";
import daftarBayarController from "../../features/daftar-bayar/daftar-bayar.controller.js";
import daftarHadirController from "../../features/daftar-hadir/daftar-hadir.controller.js";
import pejabatBerwenangController from "../../features/pejabat-berwenang/pejabat-berwenang.controller.js";
import satkerController from "../../features/satker/satker.controller.js";
import tabelNominatifController from "../../features/tabel-nominatif/tabel-nominatif.controller.js";
import { authMiddleware } from "../middleware/auth.middleware.js";
import { adminMiddleware } from "../middleware/admin.middleware.js";

export const protectedRoute = Router();

const routes = [
  // Dashboard
  {
    method: "get",
    path: "/dashboard/keuangan",
    middleware: [authMiddleware],
    handler: dashboardController.getKeuangan,
  },

  // Auth
  {
    method: "post",
    path: "/auth/logout",
    middleware: [authMiddleware],
    handler: authController.logout,
  },
  // Sesi pengguna aktif
  {
    method: "get",
    path: "/auth/me",
    middleware: [authMiddleware],
    handler: userController.getMe,
  },
  // Update profil sendiri (tanpa bisa ubah password/role)
  {
    method: "patch",
    path: "/auth/me",
    middleware: [authMiddleware],
    handler: userController.updateMe,
  },
  // Ganti password sendiri (wajib verifikasi password lama + TOTP)
  {
    method: "post",
    path: "/auth/me/change-password",
    middleware: [authMiddleware],
    handler: userController.changePassword,
  },

  // Users
  {
    method: "get",
    path: "/users",
    middleware: [authMiddleware],
    handler: userController.search,
  },
  {
    method: "get",
    path: "/users/:username",
    middleware: [authMiddleware],
    handler: userController.getByUsername,
  },
  {
    method: "patch",
    path: "/users/:username",
    middleware: [authMiddleware, adminMiddleware],
    handler: userController.update,
  },
  {
    method: "delete",
    path: "/users/:username",
    middleware: [authMiddleware, adminMiddleware],
    handler: userController.remove,
  },
  // Admin-only: verifikasi akun pengguna
  {
    method: "patch",
    path: "/users/:username/verify",
    middleware: [authMiddleware, adminMiddleware],
    handler: userController.verifyUser,
  },
  // Admin-only: reset TOTP pengguna (paksa re-setup autentikator)
  {
    method: "post",
    path: "/users/:username/reset-totp",
    middleware: [authMiddleware, adminMiddleware],
    handler: userController.resetTotp,
  },

  // Uang Harian
  {
    method: "get",
    path: "/uang-harian",
    middleware: [authMiddleware],
    handler: uangHarianController.search,
  },
  {
    method: "get",
    path: "/uang-harian/:id",
    middleware: [authMiddleware],
    handler: uangHarianController.getById,
  },
  {
    method: "post",
    path: "/uang-harian",
    middleware: [authMiddleware],
    handler: uangHarianController.create,
  },
  {
    method: "patch",
    path: "/uang-harian/:id",
    middleware: [authMiddleware],
    handler: uangHarianController.update,
  },
  {
    method: "delete",
    path: "/uang-harian/:id",
    middleware: [authMiddleware],
    handler: uangHarianController.remove,
  },

  // Nomor MAK
  {
    method: "get",
    path: "/nomor-mak",
    middleware: [authMiddleware],
    handler: nomorMAKController.search,
  },
  {
    method: "get",
    path: "/nomor-mak/:id",
    middleware: [authMiddleware],
    handler: nomorMAKController.getById,
  },
  {
    method: "post",
    path: "/nomor-mak",
    middleware: [authMiddleware],
    handler: nomorMAKController.create,
  },
  {
    method: "patch",
    path: "/nomor-mak/:id",
    middleware: [authMiddleware],
    handler: nomorMAKController.update,
  },
  {
    method: "delete",
    path: "/nomor-mak/:id",
    middleware: [authMiddleware],
    handler: nomorMAKController.remove,
  },

  // Surat Perintah
  {
    method: "get",
    path: "/surat-perintah",
    middleware: [authMiddleware],
    handler: suratPerintahController.search,
  },
  {
    method: "get",
    path: "/surat-perintah/:id",
    middleware: [authMiddleware],
    handler: suratPerintahController.getById,
  },
  {
    method: "get",
    path: "/surat-perintah/:id/generate",
    middleware: [authMiddleware],
    handler: suratPerintahController.generate,
  },
  {
    method: "get",
    path: "/surat-perintah/:id/generate-daftar-hadir",
    middleware: [authMiddleware],
    handler: daftarHadirController.generate,
  },
  {
    method: "post",
    path: "/surat-perintah",
    middleware: [authMiddleware],
    handler: suratPerintahController.create,
  },
  {
    method: "patch",
    path: "/surat-perintah/:id",
    middleware: [authMiddleware],
    handler: suratPerintahController.update,
  },
  {
    method: "delete",
    path: "/surat-perintah/:id",
    middleware: [authMiddleware],
    handler: suratPerintahController.remove,
  },

  // Daftar Bayar
  {
    method: "get",
    path: "/daftar-bayar",
    middleware: [authMiddleware],
    handler: daftarBayarController.search,
  },
  {
    method: "get",
    path: "/daftar-bayar/:id/generate",
    middleware: [authMiddleware],
    handler: daftarBayarController.generate,
  },
  {
    method: "get",
    path: "/daftar-bayar/:id",
    middleware: [authMiddleware],
    handler: daftarBayarController.getById,
  },
  {
    method: "post",
    path: "/daftar-bayar",
    middleware: [authMiddleware],
    handler: daftarBayarController.create,
  },
  {
    method: "patch",
    path: "/daftar-bayar/:id",
    middleware: [authMiddleware],
    handler: daftarBayarController.update,
  },
  {
    method: "delete",
    path: "/daftar-bayar/:id",
    middleware: [authMiddleware],
    handler: daftarBayarController.remove,
  },

  // Tabel Nominatif
  {
    method: "get",
    path: "/tabel-nominatif",
    middleware: [authMiddleware],
    handler: tabelNominatifController.search,
  },
  {
    method: "get",
    path: "/tabel-nominatif/:id/generate",
    middleware: [authMiddleware],
    handler: tabelNominatifController.generate,
  },
  {
    method: "get",
    path: "/tabel-nominatif/:id",
    middleware: [authMiddleware],
    handler: tabelNominatifController.getById,
  },
  {
    method: "post",
    path: "/tabel-nominatif",
    middleware: [authMiddleware],
    handler: tabelNominatifController.create,
  },
  {
    method: "patch",
    path: "/tabel-nominatif/:id",
    middleware: [authMiddleware],
    handler: tabelNominatifController.update,
  },
  {
    method: "delete",
    path: "/tabel-nominatif/:id",
    middleware: [authMiddleware],
    handler: tabelNominatifController.remove,
  },

  // Satker
  {
    method: "get",
    path: "/satker",
    middleware: [authMiddleware],
    handler: satkerController.get,
  },
  {
    method: "post",
    path: "/satker",
    middleware: [authMiddleware],
    handler: satkerController.create,
  },
  {
    method: "patch",
    path: "/satker/:id",
    middleware: [authMiddleware],
    handler: satkerController.update,
  },
  {
    method: "delete",
    path: "/satker/:id",
    middleware: [authMiddleware],
    handler: satkerController.remove,
  },

  // Pejabat Berwenang
  {
    method: "get",
    path: "/pejabat-berwenang",
    middleware: [authMiddleware],
    handler: pejabatBerwenangController.search,
  },
  {
    method: "get",
    path: "/pejabat-berwenang/:id",
    middleware: [authMiddleware],
    handler: pejabatBerwenangController.getById,
  },
  {
    method: "post",
    path: "/pejabat-berwenang",
    middleware: [authMiddleware],
    handler: pejabatBerwenangController.create,
  },
  {
    method: "patch",
    path: "/pejabat-berwenang/:id",
    middleware: [authMiddleware],
    handler: pejabatBerwenangController.update,
  },
  {
    method: "delete",
    path: "/pejabat-berwenang/:id",
    middleware: [authMiddleware],
    handler: pejabatBerwenangController.remove,
  },
];

routes.forEach(({ method, path, handler, middleware = [] }) => {
  protectedRoute[method](path, ...middleware, handler);
});

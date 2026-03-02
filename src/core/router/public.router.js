import { Router } from "express";
import authController from "../../features/auth/auth.controller.js";

export const publicRoute = Router();

const routes = [
  {
    method: "post",
    path: "/auth/login",
    handler: authController.login,
  },
  {
    method: "post",
    path: "/users",
    handler: authController.registration,
  },
  {
    method: "post",
    path: "/auth/refresh",
    handler: authController.refresh,
  },
  // TOTP — bagian dari alur login, tidak memerlukan access_token
  {
    method: "get",
    path: "/auth/totp/qr",
    handler: authController.getQrCode,
  },
  {
    method: "post",
    path: "/auth/totp/setup",
    handler: authController.setupTotp,
  },
  {
    method: "post",
    path: "/auth/totp/verify",
    handler: authController.verifyTotp,
  },
];

routes.forEach(({ method, path, handler, middleware = [] }) => {
  publicRoute[method](path, ...middleware, handler);
});

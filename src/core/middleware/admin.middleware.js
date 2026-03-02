import { ForbiddenError } from "../../error/forbidden.error.js";

export const adminMiddleware = (req, res, next) => {
  if (req.user?.role !== "ADMIN") {
    return next(new ForbiddenError("Akses ditolak. Hanya administrator yang dapat melakukan tindakan ini."));
  }
  next();
};

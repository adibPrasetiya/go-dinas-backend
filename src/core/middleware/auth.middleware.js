import jwt from "jsonwebtoken";
import { UnauthorizedError } from "../../error/unauthorized.error.js";
import { verifyAccessToken } from "../../utils/token.utils.js";

export const authMiddleware = (req, res, next) => {
  try {
    const token = req.cookies.access_token;

    if (!token) {
      throw new UnauthorizedError("Access token tidak ditemukan");
    }

    const payload = verifyAccessToken(token);
    req.user = { username: payload.sub, role: payload.role };

    next();
  } catch (error) {
    if (
      error instanceof jwt.TokenExpiredError ||
      error instanceof jwt.JsonWebTokenError
    ) {
      next(new UnauthorizedError("Access token tidak valid atau sudah kadaluarsa"));
    } else {
      next(error);
    }
  }
};

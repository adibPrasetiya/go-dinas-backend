import jwt from "jsonwebtoken";
import {
  ACCESS_TOKEN_SECRET,
  ACCESS_TOKEN_EXPIRY,
  PRE_AUTH_TOKEN_SECRET,
  PRE_AUTH_TOKEN_EXPIRY,
} from "../core/config/constant.js";

const generateAccessToken = (username, role) =>
  jwt.sign({ sub: username, role }, ACCESS_TOKEN_SECRET, {
    expiresIn: ACCESS_TOKEN_EXPIRY,
  });

const verifyAccessToken = (token) => jwt.verify(token, ACCESS_TOKEN_SECRET);

const generatePreAuthToken = (payload) =>
  jwt.sign(payload, PRE_AUTH_TOKEN_SECRET, {
    expiresIn: PRE_AUTH_TOKEN_EXPIRY,
  });

const verifyPreAuthToken = (token) => jwt.verify(token, PRE_AUTH_TOKEN_SECRET);

export { generateAccessToken, verifyAccessToken, generatePreAuthToken, verifyPreAuthToken };

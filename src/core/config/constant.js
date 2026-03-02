import { config } from "dotenv";

config();

// APP CONFIGURATION
export const APP_PORT = process.env.APP_PORT || 3000;

// PASSWORD CONFIGURATION
export const SALT_LENGTH = parseInt(process.env.SALT_LENGTH) || 32;
export const PASSWORD_ITERATIONS =
  parseInt(process.env.PASSWORD_ITERATIONS) || 100000;
export const KEY_LENGTH = parseInt(process.env.KEY_LENGTH) || 64;

// TOKEN CONFIGURATION
export const ACCESS_TOKEN_SECRET = process.env.ACCESS_TOKEN_SECRET;
export const ACCESS_TOKEN_EXPIRY = process.env.ACCESS_TOKEN_EXPIRY || "15m";
export const REFRESH_TOKEN_EXPIRY_DAYS =
  parseInt(process.env.REFRESH_TOKEN_EXPIRY_DAYS) || 7;
export const PRE_AUTH_TOKEN_SECRET =
  process.env.PRE_AUTH_TOKEN_SECRET || process.env.ACCESS_TOKEN_SECRET;
export const PRE_AUTH_TOKEN_EXPIRY = process.env.PRE_AUTH_TOKEN_EXPIRY || "5m";

// TOTP CONFIGURATION
export const TOTP_ISSUER = process.env.TOTP_ISSUER || "Go Dinas";

//DATABASE CONFIGURATION
export const DATABASE_USERNAME = process.env.DATABASE_USERNAME;
export const DATABASE_PASSWORD = process.env.DATABASE_PASSWORD;
export const DATABASE_PORT = process.env.DATABASE_PORT;
export const DATABASE_HOST = process.env.DATABASE_HOST;
export const DATABASE_NAME = process.env.DATABASE_NAME;

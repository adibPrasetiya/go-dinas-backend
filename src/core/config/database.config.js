import { PrismaMariaDb } from "@prisma/adapter-mariadb";
import {
  DATABASE_HOST,
  DATABASE_NAME,
  DATABASE_PASSWORD,
  DATABASE_PORT,
  DATABASE_USERNAME,
} from "./constant.js";

export const adapter = new PrismaMariaDb({
  host: DATABASE_HOST,
  user: DATABASE_USERNAME,
  password: DATABASE_PASSWORD,
  port: DATABASE_PORT,
  database: DATABASE_NAME,
  connectionLimit: 5,
});

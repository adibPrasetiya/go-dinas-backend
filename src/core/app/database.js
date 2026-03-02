import "dotenv/config";
import { PrismaClient } from "@prisma/client";
import { adapter } from "../config/database.config.js";

export const prismaClient = new PrismaClient({ adapter });

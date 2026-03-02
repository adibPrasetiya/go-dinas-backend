import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";
import { publicRoute } from "../router/public.router.js";
import { protectedRoute } from "../router/protected.router.js";
import { errorMiddleware } from "../middleware/error.middleware.js";
import { corsOptions } from "../config/cors.config.js";

export const app = express();

app.use(cors(corsOptions));

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

app.use(publicRoute);
app.use(protectedRoute);

app.use(errorMiddleware);

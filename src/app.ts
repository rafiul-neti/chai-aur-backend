import path from "node:path";
import cookieParser from "cookie-parser";
import cors from "cors";
import express from "express";
import config from "./config/index.ts";

const app = express();

app.use(
  cors({
    origin: config.cors_origin,
    credentials: true,
  }),
);

app.use(express.json({ limit: "16kb" }));
app.use(express.urlencoded({ extended: true, limit: "16kb" }));
app.use(express.static(path.join(process.cwd(), "/src/public")));
app.use(cookieParser());

// routes import
import { UserRoutes } from "./routes/user.routes.ts";

// routes declaration
app.use("/api/v1/users", UserRoutes);

export default app;

import path from "node:path";
import cookieParser from "cookie-parser";
import cors from "cors";
import express from "express";
import config from "./config/index";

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

//

// routes import
import errorHandler, { notFoundHandler } from "./middlewares/error.middleware";
import {
  commentRoutes,
  dashboardRoutes,
  healthcheckRoutes,
  likeRoutes,
  playlistRoutes,
  subscriptionRoutes,
  tweetRoutes,
  userRoutes,
  videoRoutes,
} from "./routes/index";
import ApiResponse from "./utils/ApiResponse";

app.get("/", (_, res) => {
  res
    .status(200)
    .json(new ApiResponse(200, true, "Hello from Chai_Backend server", {}));
});

// routes declaration
app.use("/api/v1/healthcheck", healthcheckRoutes);
app.use("/api/v1/users", userRoutes);
app.use("/api/v1/tweets", tweetRoutes);
app.use("/api/v1/subscriptions", subscriptionRoutes);
app.use("/api/v1/videos", videoRoutes);
app.use("/api/v1/comments", commentRoutes);
app.use("/api/v1/likes", likeRoutes);
app.use("/api/v1/playlist", playlistRoutes);
app.use("/api/v1/dashboard", dashboardRoutes);

// 404 handler for unmatched routes
app.use(notFoundHandler);

// global error handler (must be the last middleware)
app.use(errorHandler);

export default app;

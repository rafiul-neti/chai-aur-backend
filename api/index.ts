import type { IncomingMessage, ServerResponse } from "node:http";
import type { Request, Response } from "express";
import mongoose from "mongoose";
import app from "../src/app";
import config from "../src/config/index";
import { DB_NAME } from "../src/constants";

// Reuse the connection across invocations of the same serverless instance.
let connectionPromise: Promise<typeof mongoose> | null = null;

const connectDatabase = async () => {
  if (mongoose.connection.readyState === 1) {
    return;
  }

  connectionPromise ??= mongoose.connect(`${config.database_url}/${DB_NAME}`);
  await connectionPromise;
};

export default async function handler(
  req: IncomingMessage,
  res: ServerResponse,
) {
  try {
    await connectDatabase();
  } catch (error) {
    console.error("MongoDB connection failed: ", error);

    const response = res as Response;
    response.status(500).json({
      statusCode: 500,
      success: false,
      message: "Database connection failed",
      data: null,
    });
    return;
  }

  return app(req as Request, res as Response);
}

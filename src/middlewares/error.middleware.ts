import type { ErrorRequestHandler, RequestHandler } from "express";
import ApiError from "../utils/ApiError";

const notFoundHandler: RequestHandler = (req, res) => {
  return res.status(404).json({
    statusCode: 404,
    success: false,
    message: `Route ${req.method} ${req.originalUrl} not found`,
    data: null,
  });
};

const errorHandler: ErrorRequestHandler = (err, _req, res, _next) => {
  let statusCode = 500;
  let message = "Internal server error";
  let details: unknown;

  if (err instanceof ApiError) {
    statusCode = err.statusCode;
    message = err.message;
    details = err.details;
  } else if (err instanceof Error) {
    const errorStatus =
      (err as { status?: unknown; statusCode?: unknown }).status ??
      (err as { statusCode?: unknown }).statusCode;

    if (
      typeof errorStatus === "number" &&
      errorStatus >= 400 &&
      errorStatus < 600
    ) {
      statusCode = errorStatus;
    }

    message = err.message || message;
  }

  if (statusCode >= 500) {
    console.error("Unhandled error: ", err);
  }

  return res.status(statusCode).json({
    statusCode,
    success: false,
    message,
    ...(details !== undefined && { details }),
    data: null,
  });
};

export default errorHandler;
export { notFoundHandler };

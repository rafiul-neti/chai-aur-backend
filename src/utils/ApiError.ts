class ApiError extends Error {
  statusCode: number;
  details?: unknown;
  constructor(
    statusCode: number,
    message: string,
    details?: unknown,
    stack?: string,
  ) {
    super(message);
    this.statusCode = statusCode;

    if (details) {
      this.details = details;
    }

    if (stack) {
      this.stack = stack;
    } else {
      Error.captureStackTrace(this, this.constructor);
    }
  }
}

export default ApiError;

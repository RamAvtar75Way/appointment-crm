import type { ErrorRequestHandler } from "express";
import { AppError } from "../utils/error.js";
import type { ApiError } from "../types/http.js";
import { logger } from "../utils/logger.js";

export const errorMiddleware: ErrorRequestHandler = (err, _req, res, _next) => {
  const isAppError = err instanceof AppError;
  const statusCode = isAppError ? err.statusCode : 500;
  const message = isAppError ? err.message : "Internal server error";
  const code = isAppError ? err.code : "INTERNAL_ERROR";

  logger.error("Request error", { statusCode, message, code });

  const payload: ApiError = {
    success: false,
    error: {
      message,
      code
    }
  };

  res.status(statusCode).json(payload);
};

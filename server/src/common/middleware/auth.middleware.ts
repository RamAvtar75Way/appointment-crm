import type { RequestHandler } from "express";
import jwt from "jsonwebtoken";
import { z } from "zod";
import { env } from "../config/env.js";
import { AppError } from "../utils/error.js";
import { USER_ROLES, type UserRole } from "../../modules/auth/auth.types.js";

const accessTokenPayloadSchema = z.object({
  sub: z.string().min(1),
  role: z.enum(USER_ROLES),
  tokenId: z.string().min(1),
  type: z.literal("access")
});

export const authGuard: RequestHandler = (req, _res, next) => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    next(new AppError("Authorization header missing", 401, "AUTH_HEADER_MISSING"));
    return;
  }

  const token = authHeader.slice("Bearer ".length).trim();
  if (!token) {
    next(new AppError("Access token missing", 401, "ACCESS_TOKEN_MISSING"));
    return;
  }

  try {
    const decoded = jwt.verify(token, env.ACCESS_TOKEN_SECRET);
    if (typeof decoded === "string") {
      next(new AppError("Invalid access token", 401, "INVALID_ACCESS_TOKEN"));
      return;
    }

    const parsed = accessTokenPayloadSchema.safeParse(decoded);
    if (!parsed.success) {
      next(new AppError("Invalid access token", 401, "INVALID_ACCESS_TOKEN"));
      return;
    }

    req.user = { id: parsed.data.sub, role: parsed.data.role };
    next();
  } catch {
    next(new AppError("Invalid access token", 401, "INVALID_ACCESS_TOKEN"));
  }
};

export const roleGuard = (roles: UserRole[]): RequestHandler => {
  return (req, _res, next) => {
    if (!req.user) {
      next(new AppError("Unauthorized", 401, "UNAUTHORIZED"));
      return;
    }

    if (!roles.includes(req.user.role)) {
      next(new AppError("Forbidden", 403, "FORBIDDEN"));
      return;
    }

    next();
  };
};

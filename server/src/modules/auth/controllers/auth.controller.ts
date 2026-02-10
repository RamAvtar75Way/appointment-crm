import type { Request, Response } from "express";
import { env } from "../../../common/config/env.js";
import type { ApiSuccess } from "../../../common/types/http.js";
import { AppError } from "../../../common/utils/error.js";
import { authService } from "../services/auth.service.js";
import {
  googleCallbackQuerySchema,
  loginBodySchema,
  otpRequestSchema,
  otpVerifySchema,
  signupBodySchema,
  type LoginBody,
  type OtpRequestBody,
  type OtpVerifyBody,
  type SignupBody
} from "../auth.schema.js";
import type { UserSafeDto } from "../auth.types.js";

const REFRESH_COOKIE_NAME = "refresh_token";

type SignupResponse = ApiSuccess<{ user: UserSafeDto }>;

type LoginResponse = ApiSuccess<{
  user: UserSafeDto;
  accessToken: string;
}>;

type RefreshResponse = ApiSuccess<{
  accessToken: string;
}>;

type LogoutResponse = ApiSuccess<{ ok: true }>;
type OtpResponse = ApiSuccess<{ ok: true }>;

const getCookieOptions = () => {
  const sameSite = env.COOKIE_SAMESITE as "lax" | "strict" | "none";
  return {
    httpOnly: true,
    secure: env.COOKIE_SECURE,
    sameSite,
    domain: env.COOKIE_DOMAIN || undefined,
    path: "/",
    maxAge: authService.getRefreshTtlMs()
  };
};

export const authController = {
  signup: async (req: Request<{}, {}, SignupBody>, res: Response<SignupResponse>): Promise<void> => {
    const parsed = signupBodySchema.safeParse(req.body);
    if (!parsed.success) {
      throw new AppError("Invalid signup payload", 400, "INVALID_PAYLOAD");
    }

    const user = await authService.signup(parsed.data.email, parsed.data.password, parsed.data.name);
    res.status(201).json({ success: true, data: { user } });
  },

  login: async (req: Request<{}, {}, LoginBody>, res: Response<LoginResponse>): Promise<void> => {
    const parsed = loginBodySchema.safeParse(req.body);
    if (!parsed.success) {
      throw new AppError("Invalid login payload", 400, "INVALID_PAYLOAD");
    }

    const { user, tokens } = await authService.login(parsed.data.email, parsed.data.password);

    res.cookie(REFRESH_COOKIE_NAME, tokens.refreshToken, getCookieOptions());
    res.status(200).json({
      success: true,
      data: {
        user,
        accessToken: tokens.accessToken
      }
    });
  },

  refresh: async (req: Request, res: Response<RefreshResponse>): Promise<void> => {
    const refreshToken = req.cookies?.[REFRESH_COOKIE_NAME];
    if (!refreshToken || typeof refreshToken !== "string") {
      throw new AppError("Refresh token missing", 401, "REFRESH_TOKEN_MISSING");
    }

    const { tokens } = await authService.refresh(refreshToken);
    res.cookie(REFRESH_COOKIE_NAME, tokens.refreshToken, getCookieOptions());
    res.status(200).json({
      success: true,
      data: { accessToken: tokens.accessToken }
    });
  },

  logout: async (req: Request, res: Response<LogoutResponse>): Promise<void> => {
    const refreshToken = req.cookies?.[REFRESH_COOKIE_NAME];
    if (refreshToken && typeof refreshToken === "string") {
      await authService.logout(refreshToken);
    }

    res.clearCookie(REFRESH_COOKIE_NAME, getCookieOptions());
    res.status(200).json({ success: true, data: { ok: true } });
  },

  googleStart: async (_req: Request, res: Response): Promise<void> => {
    const url = authService.getGoogleAuthUrl();
    res.redirect(url);
  },

  googleCallback: async (req: Request, res: Response): Promise<void> => {
    const parsed = googleCallbackQuerySchema.safeParse(req.query);
    if (!parsed.success) {
      throw new AppError("Invalid Google callback payload", 400, "INVALID_PAYLOAD");
    }

    const { tokens } = await authService.loginWithGoogleAuthCode(parsed.data.code);

    res.cookie(REFRESH_COOKIE_NAME, tokens.refreshToken, getCookieOptions());

    const redirectUrl = new URL(env.FRONTEND_URL);
    redirectUrl.searchParams.set("auth", "success");
    res.redirect(redirectUrl.toString());
  },

  requestOtp: async (req: Request<{}, {}, OtpRequestBody>, res: Response<OtpResponse>): Promise<void> => {
    const parsed = otpRequestSchema.safeParse(req.body);
    if (!parsed.success) {
      throw new AppError("Invalid OTP request payload", 400, "INVALID_PAYLOAD");
    }

    await authService.requestEmailOtp(parsed.data.email);
    res.status(200).json({ success: true, data: { ok: true } });
  },

  verifyOtp: async (req: Request<{}, {}, OtpVerifyBody>, res: Response<OtpResponse>): Promise<void> => {
    const parsed = otpVerifySchema.safeParse(req.body);
    if (!parsed.success) {
      throw new AppError("Invalid OTP payload", 400, "INVALID_PAYLOAD");
    }

    await authService.verifyEmailOtp(parsed.data.email, parsed.data.code);
    res.status(200).json({ success: true, data: { ok: true } });
  }
};

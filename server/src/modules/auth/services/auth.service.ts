import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import { randomUUID } from "node:crypto";
import { OAuth2Client } from "google-auth-library";
import { env } from "../../../common/config/env.js";
import { redis } from "../../../common/db/redis.js";
import { AppError } from "../../../common/utils/error.js";
import { UserModel, type UserDocument } from "../auth.model.js";
import { sendOtpEmail } from "../auth.mailer.js";
import type {
  AccessTokenPayload,
  AuthSession,
  AuthTokens,
  RefreshTokenPayload,
  UserRole,
  UserSafeDto
} from "../auth.types.js";

const ACCESS_TOKEN_TTL_SECONDS = env.ACCESS_TOKEN_TTL_MINUTES * 60;
const REFRESH_TOKEN_TTL_SECONDS = env.REFRESH_TOKEN_TTL_DAYS * 24 * 60 * 60;

const SESSION_PREFIX = "session:";
const OTP_PREFIX = "email_otp:";
const OTP_COOLDOWN_PREFIX = "email_otp_cooldown:";

const OTP_TTL_SECONDS = 10 * 60;
const OTP_COOLDOWN_SECONDS = 60;

const toUserSafeDto = (user: UserDocument): UserSafeDto => ({
  id: user._id.toString(),
  email: user.email,
  name: user.name,
  role: user.role,
  provider: user.provider,
  createdAt: user.createdAt
});

const hashPassword = async (password: string): Promise<string> => {
  return bcrypt.hash(password, env.BCRYPT_SALT_ROUNDS);
};

const comparePassword = async (password: string, passwordHash: string): Promise<boolean> => {
  return bcrypt.compare(password, passwordHash);
};

const getGoogleClient = (): OAuth2Client => {
  return new OAuth2Client(env.GOOGLE_CLIENT_ID, env.GOOGLE_CLIENT_SECRET, env.GOOGLE_REDIRECT_URI);
};

const signAccessToken = (payload: AccessTokenPayload): string => {
  return jwt.sign(payload, env.ACCESS_TOKEN_SECRET, {
    expiresIn: `${env.ACCESS_TOKEN_TTL_MINUTES}m`
  });
};

const signRefreshToken = (payload: RefreshTokenPayload): string => {
  return jwt.sign(payload, env.REFRESH_TOKEN_SECRET, {
    expiresIn: `${env.REFRESH_TOKEN_TTL_DAYS}d`
  });
};

const buildSessionKey = (tokenId: string): string => `${SESSION_PREFIX}${tokenId}`;

const createSession = async (session: AuthSession): Promise<void> => {
  const key = buildSessionKey(session.tokenId);
  await redis.set(key, JSON.stringify(session), "EX", REFRESH_TOKEN_TTL_SECONDS);
};

const deleteSession = async (tokenId: string): Promise<void> => {
  const key = buildSessionKey(tokenId);
  await redis.del(key);
};

const getSession = async (tokenId: string): Promise<AuthSession | null> => {
  const key = buildSessionKey(tokenId);
  const value = await redis.get(key);
  if (!value) {
    return null;
  }
  return JSON.parse(value) as AuthSession;
};

const issueTokens = async (user: UserDocument, tokenId: string): Promise<AuthTokens> => {
  const accessPayload: AccessTokenPayload = {
    sub: user._id.toString(),
    role: user.role,
    tokenId,
    type: "access"
  };

  const refreshPayload: RefreshTokenPayload = {
    sub: user._id.toString(),
    tokenId,
    type: "refresh"
  };

  return {
    accessToken: signAccessToken(accessPayload),
    refreshToken: signRefreshToken(refreshPayload)
  };
};

const createAuthSessionWithTokens = async (
  user: UserDocument
): Promise<{ user: UserSafeDto; tokens: AuthTokens }> => {
  const tokenId = randomUUID();
  const session: AuthSession = {
    userId: user._id.toString(),
    tokenId,
    createdAt: new Date().toISOString()
  };
  await createSession(session);

  const tokens = await issueTokens(user, tokenId);
  return { user: toUserSafeDto(user), tokens };
};

const buildOtpKey = (email: string): string => `${OTP_PREFIX}${email}`;
const buildOtpCooldownKey = (email: string): string => `${OTP_COOLDOWN_PREFIX}${email}`;

const requestEmailOtp = async (email: string): Promise<void> => {
  const normalizedEmail = email.toLowerCase().trim();
  const user = await UserModel.findOne({ email: normalizedEmail });
  if (!user) {
    throw new AppError("User not found", 404, "USER_NOT_FOUND");
  }

  const cooldownKey = buildOtpCooldownKey(normalizedEmail);
  const cooldown = await redis.get(cooldownKey);
  if (cooldown) {
    throw new AppError("Please wait before requesting a new code", 429, "OTP_COOLDOWN");
  }

  const code = Math.floor(100000 + Math.random() * 900000).toString();
  await redis.set(buildOtpKey(normalizedEmail), code, "EX", OTP_TTL_SECONDS);
  await redis.set(cooldownKey, "1", "EX", OTP_COOLDOWN_SECONDS);

  await sendOtpEmail({ to: normalizedEmail, code });
};

const verifyEmailOtp = async (email: string, code: string): Promise<void> => {
  const normalizedEmail = email.toLowerCase().trim();
  const otpKey = buildOtpKey(normalizedEmail);
  const storedCode = await redis.get(otpKey);

  if (!storedCode) {
    throw new AppError("Verification code expired", 400, "OTP_EXPIRED");
  }

  if (storedCode !== code) {
    throw new AppError("Invalid verification code", 400, "OTP_INVALID");
  }

  const user = await UserModel.findOne({ email: normalizedEmail });
  if (!user) {
    throw new AppError("User not found", 404, "USER_NOT_FOUND");
  }

  user.emailVerified = true;
  user.emailVerifiedAt = new Date();
  await user.save();

  await redis.del(otpKey);
};

const resolveSignupRole = async (): Promise<UserRole> => {
  const hasUsers = await UserModel.exists({});
  if (!hasUsers) {
    return "admin";
  }
  if (!env.ALLOW_PUBLIC_SIGNUP) {
    throw new AppError("Signup is disabled. Please contact your administrator.", 403, "SIGNUP_DISABLED");
  }
  return "staff";
};

export const authService = {
  signup: async (email: string, password: string, name: string): Promise<UserSafeDto> => {
    const normalizedEmail = email.toLowerCase().trim();
    const existing = await UserModel.findOne({ email: normalizedEmail }).lean();
    if (existing) {
      throw new AppError("Email already in use", 409, "EMAIL_EXISTS");
    }

    const role = await resolveSignupRole();
    const passwordHash = await hashPassword(password);
    const user = await UserModel.create({
      email: normalizedEmail,
      passwordHash,
      name,
      role,
      provider: "local"
    });

    await requestEmailOtp(user.email);

    return toUserSafeDto(user);
  },

  login: async (email: string, password: string): Promise<{ user: UserSafeDto; tokens: AuthTokens }> => {
    const normalizedEmail = email.toLowerCase().trim();
    const user = await UserModel.findOne({ email: normalizedEmail });
    if (!user) {
      throw new AppError("Invalid credentials", 401, "INVALID_CREDENTIALS");
    }

    if (!user.passwordHash) {
      throw new AppError("Password login not available for this account", 400, "PASSWORD_LOGIN_DISABLED");
    }

    const isValid = await comparePassword(password, user.passwordHash);
    if (!isValid) {
      throw new AppError("Invalid credentials", 401, "INVALID_CREDENTIALS");
    }

    return createAuthSessionWithTokens(user);
  },

  refresh: async (refreshToken: string): Promise<{ tokens: AuthTokens; userId: string }> => {
    let payload: RefreshTokenPayload;

    try {
      const decoded = jwt.verify(refreshToken, env.REFRESH_TOKEN_SECRET);
      if (typeof decoded === "string") {
        throw new AppError("Invalid refresh token", 401, "INVALID_REFRESH_TOKEN");
      }
      payload = decoded as RefreshTokenPayload;
    } catch {
      throw new AppError("Invalid refresh token", 401, "INVALID_REFRESH_TOKEN");
    }

    if (payload.type !== "refresh") {
      throw new AppError("Invalid refresh token", 401, "INVALID_REFRESH_TOKEN");
    }

    const session = await getSession(payload.tokenId);
    if (!session || session.userId !== payload.sub) {
      throw new AppError("Refresh session expired", 401, "REFRESH_SESSION_EXPIRED");
    }

    await deleteSession(payload.tokenId);

    const newTokenId = randomUUID();
    const newSession: AuthSession = {
      userId: payload.sub,
      tokenId: newTokenId,
      createdAt: new Date().toISOString()
    };
    await createSession(newSession);

    const user = await UserModel.findById(payload.sub);
    if (!user) {
      throw new AppError("User not found", 404, "USER_NOT_FOUND");
    }

    const tokens = await issueTokens(user, newTokenId);
    return { tokens, userId: payload.sub };
  },

  logout: async (refreshToken: string): Promise<void> => {
    try {
      const decoded = jwt.verify(refreshToken, env.REFRESH_TOKEN_SECRET);
      if (typeof decoded === "string") {
        return;
      }
      const payload = decoded as RefreshTokenPayload;
      if (payload.type !== "refresh") {
        return;
      }
      await deleteSession(payload.tokenId);
    } catch {
      return;
    }
  },

  getGoogleAuthUrl: (): string => {
    const client = getGoogleClient();
    return client.generateAuthUrl({
      access_type: "offline",
      scope: ["openid", "email", "profile"],
      prompt: "consent"
    });
  },

  loginWithGoogleAuthCode: async (
    code: string
  ): Promise<{ user: UserSafeDto; tokens: AuthTokens }> => {
    const client = getGoogleClient();
    const { tokens } = await client.getToken(code);
    const idToken = tokens.id_token;
    if (!idToken) {
      throw new AppError("Missing Google id token", 401, "GOOGLE_ID_TOKEN_MISSING");
    }

    const ticket = await client.verifyIdToken({
      idToken,
      audience: env.GOOGLE_CLIENT_ID
    });
    const payload = ticket.getPayload();
    if (!payload || !payload.email) {
      throw new AppError("Google token missing email", 401, "GOOGLE_EMAIL_MISSING");
    }
    if (payload.email_verified === false) {
      throw new AppError("Google email not verified", 401, "GOOGLE_EMAIL_NOT_VERIFIED");
    }

    const normalizedEmail = payload.email.toLowerCase().trim();
    let user = await UserModel.findOne({ email: normalizedEmail });
    if (!user) {
      const role = await resolveSignupRole();
      const name = payload.name ?? payload.given_name ?? normalizedEmail;
      user = await UserModel.create({
        email: normalizedEmail,
        passwordHash: null,
        name,
        role,
        provider: "google",
        emailVerified: true,
        emailVerifiedAt: new Date()
      });
    }

    return createAuthSessionWithTokens(user);
  },

  getRefreshTtlMs: (): number => REFRESH_TOKEN_TTL_SECONDS * 1000,
  getAccessTtlSeconds: (): number => ACCESS_TOKEN_TTL_SECONDS,
  requestEmailOtp,
  verifyEmailOtp
};

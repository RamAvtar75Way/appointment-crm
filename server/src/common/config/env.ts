import { cleanEnv, bool, num, str } from "envalid";
import { config } from "dotenv";

config();

export const env = cleanEnv(process.env, {
  NODE_ENV: str({ choices: ["development", "test", "production"], default: "development" }),
  PORT: num({ default: 5000 }),
  MONGODB_URI: str(),
  REDIS_URL: str(),
  ACCESS_TOKEN_SECRET: str(),
  REFRESH_TOKEN_SECRET: str(),
  ACCESS_TOKEN_TTL_MINUTES: num({ default: 15 }),
  REFRESH_TOKEN_TTL_DAYS: num({ default: 30 }),
  BCRYPT_SALT_ROUNDS: num({ default: 12 }),
  ALLOW_PUBLIC_SIGNUP: bool({ default: false }),
  COOKIE_SECURE: bool({ default: false }),
  COOKIE_SAMESITE: str({ choices: ["strict", "lax", "none"], default: "lax" }),
  COOKIE_DOMAIN: str({ default: "" }),
  CORS_ORIGIN: str({ default: "" }),
  GOOGLE_CLIENT_ID: str(),
  GOOGLE_CLIENT_SECRET: str(),
  GOOGLE_REDIRECT_URI: str(),
  FRONTEND_URL: str(),
  SMTP_HOST: str(),
  SMTP_PORT: num({ default: 587 }),
  SMTP_USER: str(),
  SMTP_PASS: str(),
  SMTP_FROM_EMAIL: str()
});

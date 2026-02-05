import { z } from "zod";

export const signupBodySchema = z.object({
  email: z.string().email().max(320),
  password: z.string().min(8).max(72),
  name: z.string().min(1).max(120)
});

export const loginBodySchema = z.object({
  email: z.string().email().max(320),
  password: z.string().min(8).max(72)
});

export const refreshBodySchema = z.object({});

export const logoutBodySchema = z.object({});

export const googleCallbackQuerySchema = z.object({
  code: z.string().min(1)
});

export const otpRequestSchema = z.object({
  email: z.string().email().max(320)
});

export const otpVerifySchema = z.object({
  email: z.string().email().max(320),
  code: z.string().regex(/^\d{6}$/)
});

export type SignupBody = z.infer<typeof signupBodySchema>;
export type LoginBody = z.infer<typeof loginBodySchema>;
export type OtpRequestBody = z.infer<typeof otpRequestSchema>;
export type OtpVerifyBody = z.infer<typeof otpVerifySchema>;

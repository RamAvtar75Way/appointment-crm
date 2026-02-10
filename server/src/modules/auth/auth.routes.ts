import { Router } from "express";
import { authController } from "./controllers/auth.controller.js";

export const authRouter = Router();

authRouter.post("/signup", (req, res, next) => {
  authController.signup(req, res).catch(next);
});

authRouter.post("/login", (req, res, next) => {
  authController.login(req, res).catch(next);
});

authRouter.post("/refresh", (req, res, next) => {
  authController.refresh(req, res).catch(next);
});

authRouter.post("/logout", (req, res, next) => {
  authController.logout(req, res).catch(next);
});

authRouter.get("/google/start", (req, res, next) => {
  authController.googleStart(req, res).catch(next);
});

authRouter.get("/google/callback", (req, res, next) => {
  authController.googleCallback(req, res).catch(next);
});

authRouter.post("/otp/request", (req, res, next) => {
  authController.requestOtp(req, res).catch(next);
});

authRouter.post("/otp/verify", (req, res, next) => {
  authController.verifyOtp(req, res).catch(next);
});

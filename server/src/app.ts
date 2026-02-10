import express from "express";
import cors from "cors";
import helmet from "helmet";
import cookieParser from "cookie-parser";
import { env } from "./common/config/env.js";
import { errorMiddleware } from "./common/middleware/error.middleware.js";
import { authRouter } from "./modules/auth/auth.routes.js";
import { authGuard, roleGuard } from "./common/middleware/auth.middleware.js";
import { customerRouter } from "./modules/customers/customer.routes.js";
import { staffRouter } from "./modules/staff/staff.routes.js";
import { appointmentRouter } from "./modules/appointments/appointment.routes.js";
import { reminderTemplateRouter } from "./modules/reminders/reminderTemplate.routes.js";
import { waitlistRouter } from "./modules/waitlist/waitlist.routes.js";
import { followupRouter } from "./modules/followups/followup.routes.js";
import { analyticsRouter } from "./modules/analytics/analytics.routes.js";

const buildCorsOrigin = () => {
  if (!env.CORS_ORIGIN) {
    return true;
  }
  return env.CORS_ORIGIN.split(",").map((origin) => origin.trim());
};

import { limiter } from "./common/middleware/rateLimiter.js";

// ... imports

export const createApp = () => {
  const app = express();

  app.use(helmet());
  app.use(cors({ origin: buildCorsOrigin(), credentials: true }));
  app.use(limiter);
  app.use(express.json());
  app.use(cookieParser());

  app.get("/", (_req, res) => {
    res.send("OK");
  });

  app.use("/auth", authRouter);
  app.use("/customers", authGuard, customerRouter);
  app.use("/staff", authGuard, roleGuard(["admin", "manager"]), staffRouter);
  app.use("/appointments", authGuard, appointmentRouter);
  app.use("/reminders/templates", authGuard, roleGuard(["admin", "manager"]), reminderTemplateRouter);
  app.use("/waitlist", authGuard, waitlistRouter);
  app.use("/followups", authGuard, followupRouter);
  app.use("/analytics", authGuard, roleGuard(["admin", "manager"]), analyticsRouter);

  app.use(errorMiddleware);

  return app;
};

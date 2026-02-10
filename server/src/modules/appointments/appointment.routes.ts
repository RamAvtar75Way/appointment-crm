import { Router } from "express";
import { appointmentController } from "./controllers/appointment.controller.js";

export const appointmentRouter = Router();

appointmentRouter.get("/", (req, res, next) => {
  appointmentController.list(req, res).catch(next);
});

appointmentRouter.get("/:id", (req, res, next) => {
  appointmentController.getById(req, res).catch(next);
});

appointmentRouter.post("/", (req, res, next) => {
  appointmentController.create(req, res).catch(next);
});

appointmentRouter.patch("/:id", (req, res, next) => {
  appointmentController.update(req, res).catch(next);
});

appointmentRouter.post("/:id/cancel", (req, res, next) => {
  appointmentController.cancel(req, res).catch(next);
});

appointmentRouter.post("/:id/reschedule", (req, res, next) => {
  appointmentController.reschedule(req, res).catch(next);
});

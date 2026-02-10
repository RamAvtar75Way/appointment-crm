import { Router } from "express";
import { waitlistController } from "./controllers/waitlist.controller.js";

export const waitlistRouter = Router();

waitlistRouter.get("/", (req, res, next) => {
  waitlistController.list(req, res).catch(next);
});

waitlistRouter.get("/:id", (req, res, next) => {
  waitlistController.getById(req, res).catch(next);
});

waitlistRouter.post("/", (req, res, next) => {
  waitlistController.create(req, res).catch(next);
});

waitlistRouter.patch("/:id", (req, res, next) => {
  waitlistController.update(req, res).catch(next);
});

waitlistRouter.delete("/:id", (req, res, next) => {
  waitlistController.remove(req, res).catch(next);
});

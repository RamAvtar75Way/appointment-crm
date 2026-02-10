import { Router } from "express";
import { followupController } from "./controllers/followup.controller.js";

export const followupRouter = Router();

followupRouter.get("/", (req, res, next) => {
  followupController.list(req, res).catch(next);
});

followupRouter.patch("/:id", (req, res, next) => {
  followupController.update(req, res).catch(next);
});

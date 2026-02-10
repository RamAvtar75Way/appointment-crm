import { Router } from "express";
import { reminderTemplateController } from "./controllers/reminderTemplate.controller.js";

export const reminderTemplateRouter = Router();

reminderTemplateRouter.get("/", (req, res, next) => {
  reminderTemplateController.list(req, res).catch(next);
});

reminderTemplateRouter.get("/:id", (req, res, next) => {
  reminderTemplateController.getById(req, res).catch(next);
});

reminderTemplateRouter.post("/", (req, res, next) => {
  reminderTemplateController.create(req, res).catch(next);
});

reminderTemplateRouter.patch("/:id", (req, res, next) => {
  reminderTemplateController.update(req, res).catch(next);
});

reminderTemplateRouter.delete("/:id", (req, res, next) => {
  reminderTemplateController.remove(req, res).catch(next);
});

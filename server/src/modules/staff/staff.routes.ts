import { Router } from "express";
import { staffController } from "./controllers/staff.controller.js";

export const staffRouter = Router();

staffRouter.get("/", (req, res, next) => {
  staffController.list(req, res).catch(next);
});

staffRouter.get("/:id", (req, res, next) => {
  staffController.getById(req, res).catch(next);
});

staffRouter.post("/", (req, res, next) => {
  staffController.create(req, res).catch(next);
});

staffRouter.patch("/:id", (req, res, next) => {
  staffController.update(req, res).catch(next);
});

staffRouter.delete("/:id", (req, res, next) => {
  staffController.remove(req, res).catch(next);
});

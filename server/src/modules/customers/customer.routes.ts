import { Router } from "express";
import { customerController } from "./controllers/customer.controller.js";

export const customerRouter = Router();

customerRouter.get("/", (req, res, next) => {
  customerController.list(req, res).catch(next);
});

customerRouter.get("/:id", (req, res, next) => {
  customerController.getById(req, res).catch(next);
});

customerRouter.post("/", (req, res, next) => {
  customerController.create(req, res).catch(next);
});

customerRouter.patch("/:id", (req, res, next) => {
  customerController.update(req, res).catch(next);
});

customerRouter.delete("/:id", (req, res, next) => {
  customerController.remove(req, res).catch(next);
});

customerRouter.post("/:id/notes", (req, res, next) => {
  customerController.addNote(req, res).catch(next);
});

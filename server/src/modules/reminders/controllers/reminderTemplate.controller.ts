import type { Request, Response } from "express";
import type { ApiSuccess } from "../../../common/types/http.js";
import { AppError } from "../../../common/utils/error.js";
import {
  createReminderTemplateSchema,
  updateReminderTemplateSchema,
  type CreateReminderTemplateBody,
  type UpdateReminderTemplateBody
} from "../reminderTemplate.schema.js";
import { reminderTemplateService } from "../services/reminderTemplate.service.js";
import type { ReminderTemplateDTO } from "shared-types";

const parseId = (value: unknown): string => {
  if (typeof value !== "string") {
    throw new AppError("Invalid template id", 400, "INVALID_ID");
  }
  return value;
};

type ListResponse = ApiSuccess<{ templates: ReminderTemplateDTO[] }>;

type TemplateResponse = ApiSuccess<{ template: ReminderTemplateDTO }>;

type DeleteResponse = ApiSuccess<{ ok: true }>;

export const reminderTemplateController = {
  list: async (_req: Request, res: Response<ListResponse>): Promise<void> => {
    const templates = await reminderTemplateService.list();
    res.status(200).json({ success: true, data: { templates } });
  },

  getById: async (req: Request, res: Response<TemplateResponse>): Promise<void> => {
    const id = parseId(req.params.id);
    const template = await reminderTemplateService.getById(id);
    res.status(200).json({ success: true, data: { template } });
  },

  create: async (req: Request<{}, {}, CreateReminderTemplateBody>, res: Response<TemplateResponse>): Promise<void> => {
    const parsed = createReminderTemplateSchema.safeParse(req.body);
    if (!parsed.success) {
      throw new AppError("Invalid payload", 400, "INVALID_PAYLOAD");
    }

    const template = await reminderTemplateService.create(parsed.data);
    res.status(201).json({ success: true, data: { template } });
  },

  update: async (req: Request<{ id: string }, {}, UpdateReminderTemplateBody>, res: Response<TemplateResponse>): Promise<void> => {
    const id = parseId(req.params.id);
    const parsed = updateReminderTemplateSchema.safeParse(req.body);
    if (!parsed.success) {
      throw new AppError("Invalid payload", 400, "INVALID_PAYLOAD");
    }

    const template = await reminderTemplateService.update(id, parsed.data);
    res.status(200).json({ success: true, data: { template } });
  },

  remove: async (req: Request, res: Response<DeleteResponse>): Promise<void> => {
    const id = parseId(req.params.id);
    await reminderTemplateService.remove(id);
    res.status(200).json({ success: true, data: { ok: true } });
  }
};

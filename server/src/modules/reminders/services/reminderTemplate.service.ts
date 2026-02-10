import { Types } from "mongoose";
import { AppError } from "../../../common/utils/error.js";
import { ReminderTemplateModel, type ReminderTemplateDocument } from "../reminderTemplate.model.js";
import type { CreateReminderTemplateBody, UpdateReminderTemplateBody } from "../reminderTemplate.schema.js";
import type { ReminderTemplateDTO, ReminderType } from "shared-types";

const mapTemplate = (template: ReminderTemplateDocument): ReminderTemplateDTO => ({
  id: template._id.toString(),
  name: template.name,
  channel: template.channel,
  subject: template.subject,
  body: template.body,
  variables: template.variables,
  isActive: template.isActive,
  createdAt: template.createdAt.toISOString(),
  updatedAt: template.updatedAt.toISOString()
});

export const reminderTemplateService = {
  list: async (): Promise<ReminderTemplateDTO[]> => {
    const templates = await ReminderTemplateModel.find().sort({ createdAt: -1 });
    return templates.map(mapTemplate);
  },

  getById: async (id: string): Promise<ReminderTemplateDTO> => {
    if (!Types.ObjectId.isValid(id)) {
      throw new AppError("Invalid template id", 400, "INVALID_ID");
    }

    const template = await ReminderTemplateModel.findById(id);
    if (!template) {
      throw new AppError("Template not found", 404, "TEMPLATE_NOT_FOUND");
    }

    return mapTemplate(template);
  },

  create: async (payload: CreateReminderTemplateBody): Promise<ReminderTemplateDTO> => {
    const existing = await ReminderTemplateModel.findOne({ name: payload.name });
    if (existing) {
      throw new AppError("Template name already exists", 409, "TEMPLATE_EXISTS");
    }

    const template = await ReminderTemplateModel.create({
      name: payload.name,
      channel: payload.channel,
      subject: payload.subject ?? null,
      body: payload.body,
      variables: payload.variables ?? [],
      isActive: payload.isActive ?? true
    });

    return mapTemplate(template);
  },

  update: async (id: string, payload: UpdateReminderTemplateBody): Promise<ReminderTemplateDTO> => {
    if (!Types.ObjectId.isValid(id)) {
      throw new AppError("Invalid template id", 400, "INVALID_ID");
    }

    const template = await ReminderTemplateModel.findById(id);
    if (!template) {
      throw new AppError("Template not found", 404, "TEMPLATE_NOT_FOUND");
    }

    if (payload.name && payload.name !== template.name) {
      const existing = await ReminderTemplateModel.findOne({ name: payload.name });
      if (existing) {
        throw new AppError("Template name already exists", 409, "TEMPLATE_EXISTS");
      }
    }

    if (payload.name !== undefined) {
      template.name = payload.name;
    }
    if (payload.channel !== undefined) {
      template.channel = payload.channel;
    }
    if (payload.subject !== undefined) {
      template.subject = payload.subject ?? null;
    }
    if (payload.body !== undefined) {
      template.body = payload.body;
    }
    if (payload.variables !== undefined) {
      template.variables = payload.variables;
    }
    if (payload.isActive !== undefined) {
      template.isActive = payload.isActive;
    }

    await template.save();
    return mapTemplate(template);
  },

  remove: async (id: string): Promise<void> => {
    if (!Types.ObjectId.isValid(id)) {
      throw new AppError("Invalid template id", 400, "INVALID_ID");
    }

    const template = await ReminderTemplateModel.findById(id);
    if (!template) {
      throw new AppError("Template not found", 404, "TEMPLATE_NOT_FOUND");
    }

    await template.deleteOne();
  },

  getByType: async (type: ReminderType): Promise<ReminderTemplateDTO | null> => {
    const template = await ReminderTemplateModel.findOne({ name: type, isActive: true });
    return template ? mapTemplate(template) : null;
  }
};

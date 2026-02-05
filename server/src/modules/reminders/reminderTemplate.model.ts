import { Schema, model, type HydratedDocument } from "mongoose";
import { buildSchemaOptions } from "../../common/db/schema.js";
import { REMINDER_CHANNELS, type ReminderChannel } from "../../common/types/enums.js";

export interface ReminderTemplate {
  name: string;
  channel: ReminderChannel;
  subject: string | null;
  body: string;
  variables: string[];
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const reminderTemplateSchema = new Schema<ReminderTemplate>(
  {
    name: { type: String, required: true, trim: true },
    channel: { type: String, required: true, enum: REMINDER_CHANNELS },
    subject: { type: String, required: false, default: null, trim: true },
    body: { type: String, required: true },
    variables: { type: [String], default: [] },
    isActive: { type: Boolean, required: true, default: true }
  },
  buildSchemaOptions("reminder_templates") as any
);

reminderTemplateSchema.index({ name: 1 }, { unique: true });

export type ReminderTemplateDocument = HydratedDocument<ReminderTemplate>;

export const ReminderTemplateModel = model<ReminderTemplate>(
  "ReminderTemplate",
  reminderTemplateSchema
);

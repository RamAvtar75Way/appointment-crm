import { Schema, model, Types, type HydratedDocument } from "mongoose";
import { buildSchemaOptions } from "../../common/db/schema.js";
import {
  REMINDER_CHANNELS,
  REMINDER_LOG_STATUSES,
  type ReminderChannel,
  type ReminderLogStatus
} from "../../common/types/enums.js";

export interface ReminderLog {
  appointmentId: Types.ObjectId;
  customerId: Types.ObjectId;
  channel: ReminderChannel;
  templateId: Types.ObjectId;
  scheduledFor: Date;
  sentAt: Date | null;
  status: ReminderLogStatus;
  errorMessage: string | null;
  createdAt: Date;
  updatedAt: Date;
}

const reminderLogSchema = new Schema<ReminderLog>(
  {
    appointmentId: { type: Schema.Types.ObjectId, required: true, ref: "Appointment" },
    customerId: { type: Schema.Types.ObjectId, required: true, ref: "Customer" },
    channel: { type: String, required: true, enum: REMINDER_CHANNELS },
    templateId: { type: Schema.Types.ObjectId, required: true, ref: "ReminderTemplate" },
    scheduledFor: { type: Date, required: true },
    sentAt: { type: Date, required: false, default: null },
    status: { type: String, required: true, enum: REMINDER_LOG_STATUSES, default: "pending" },
    errorMessage: { type: String, required: false, default: null }
  },
  buildSchemaOptions("reminder_logs") as any
);

reminderLogSchema.index({ scheduledFor: 1 });
reminderLogSchema.index({ status: 1 });

export type ReminderLogDocument = HydratedDocument<ReminderLog>;

export const ReminderLogModel = model<ReminderLog>("ReminderLog", reminderLogSchema);

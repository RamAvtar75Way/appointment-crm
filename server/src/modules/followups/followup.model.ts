import { Schema, model, Types, type HydratedDocument } from "mongoose";
import { buildSchemaOptions } from "../../common/db/schema.js";
import {
  FOLLOWUP_TASK_STATUSES,
  FOLLOWUP_TASK_TYPES,
  type FollowupTaskStatus,
  type FollowupTaskType
} from "../../common/types/enums.js";

export interface FollowupTask {
  customerId: Types.ObjectId;
  appointmentId: Types.ObjectId;
  assignedTo: Types.ObjectId;
  dueAt: Date;
  status: FollowupTaskStatus;
  taskType: FollowupTaskType;
  notes: string;
  createdAt: Date;
  updatedAt: Date;
}

const followupTaskSchema = new Schema<FollowupTask>(
  {
    customerId: { type: Schema.Types.ObjectId, required: true, ref: "Customer" },
    appointmentId: { type: Schema.Types.ObjectId, required: true, ref: "Appointment" },
    assignedTo: { type: Schema.Types.ObjectId, required: true, ref: "User" },
    dueAt: { type: Date, required: true },
    status: { type: String, required: true, enum: FOLLOWUP_TASK_STATUSES, default: "pending" },
    taskType: { type: String, required: true, enum: FOLLOWUP_TASK_TYPES },
    notes: { type: String, required: true, trim: true }
  },
  buildSchemaOptions("followups") as any
);

followupTaskSchema.index({ assignedTo: 1, dueAt: 1 });
followupTaskSchema.index({ status: 1 });

export type FollowupTaskDocument = HydratedDocument<FollowupTask>;

export const FollowupModel = model<FollowupTask>("FollowupTask", followupTaskSchema);

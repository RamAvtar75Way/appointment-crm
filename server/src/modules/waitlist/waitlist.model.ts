import { Schema, model, Types, type HydratedDocument } from "mongoose";
import { buildSchemaOptions } from "../../common/db/schema.js";
import { WAITLIST_STATUSES, type WaitlistStatus } from "../../common/types/enums.js";

export interface WaitlistEntry {
  customerId: Types.ObjectId;
  appointmentTypeId: Types.ObjectId;
  preferredStaffIds: Types.ObjectId[];
  preferredDateFrom: Date;
  preferredDateTo: Date;
  priority: number;
  status: WaitlistStatus;
  createdAt: Date;
  updatedAt: Date;
}

const waitlistSchema = new Schema<WaitlistEntry>(
  {
    customerId: { type: Schema.Types.ObjectId, required: true, ref: "Customer" },
    appointmentTypeId: { type: Schema.Types.ObjectId, required: true, ref: "AppointmentType" },
    preferredStaffIds: { type: [Schema.Types.ObjectId], ref: "User", default: [] },
    preferredDateFrom: { type: Date, required: true },
    preferredDateTo: { type: Date, required: true },
    priority: { type: Number, required: true, default: 0 },
    status: { type: String, required: true, enum: WAITLIST_STATUSES, default: "active" }
  },
  buildSchemaOptions("waitlist_entries") as any
);

waitlistSchema.index({ status: 1 });
waitlistSchema.index({ preferredDateFrom: 1, preferredDateTo: 1 });

export type WaitlistDocument = HydratedDocument<WaitlistEntry>;

export const WaitlistModel = model<WaitlistEntry>("WaitlistEntry", waitlistSchema);

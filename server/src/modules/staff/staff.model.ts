import { Schema, model, Types, type HydratedDocument } from "mongoose";
import { buildSchemaOptions, subSchemaOptions } from "../../common/db/schema.js";

export interface StaffAvailability {
  dayOfWeek: number;
  startMinutes: number;
  endMinutes: number;
  appointmentTypes: Types.ObjectId[];
}

export interface StaffProfile {
  userId: Types.ObjectId;
  displayName: string;
  timezone: string;
  availability: StaffAvailability[];
  createdAt: Date;
  updatedAt: Date;
}

const staffAvailabilitySchema = new Schema<StaffAvailability>(
  {
    dayOfWeek: { type: Number, required: true, min: 0, max: 6 },
    startMinutes: { type: Number, required: true },
    endMinutes: { type: Number, required: true },
    appointmentTypes: { type: [Schema.Types.ObjectId], ref: "AppointmentType", default: [] }
  },
  { _id: false, ...subSchemaOptions } as any
);

const staffProfileSchema = new Schema<StaffProfile>(
  {
    userId: { type: Schema.Types.ObjectId, required: true, ref: "User" },
    displayName: { type: String, required: true, trim: true },
    timezone: { type: String, required: true },
    availability: { type: [staffAvailabilitySchema], default: [] }
  },
  buildSchemaOptions("staff_profiles") as any
);

staffProfileSchema.index({ userId: 1 }, { unique: true });

export type StaffAvailabilityDocument = StaffAvailability;
export type StaffProfileDocument = HydratedDocument<StaffProfile>;

export const StaffModel = model<StaffProfile>("StaffProfile", staffProfileSchema);

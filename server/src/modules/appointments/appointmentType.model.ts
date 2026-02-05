import { Schema, model, type HydratedDocument } from "mongoose";
import { buildSchemaOptions } from "../../common/db/schema.js";

export interface AppointmentType {
  name: string;
  durationMinutes: number;
  price: number;
  color: string;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const appointmentTypeSchema = new Schema<AppointmentType>(
  {
    name: { type: String, required: true, trim: true },
    durationMinutes: { type: Number, required: true },
    price: { type: Number, required: true },
    color: { type: String, required: true, trim: true },
    isActive: { type: Boolean, required: true, default: true }
  },
  buildSchemaOptions("appointment_types") as any
);

appointmentTypeSchema.index({ name: 1 }, { unique: true });

export type AppointmentTypeDocument = HydratedDocument<AppointmentType>;

export const AppointmentTypeModel = model<AppointmentType>("AppointmentType", appointmentTypeSchema);

import { Schema, model, Types, type HydratedDocument } from "mongoose";
import { buildSchemaOptions } from "../../common/db/schema.js";
import {
  APPOINTMENT_STATUSES,
  CONFIRMATION_STATUSES,
  type AppointmentStatus,
  type ConfirmationStatus
} from "../../common/types/enums.js";

export interface Appointment {
  customerId: Types.ObjectId;
  staffId: Types.ObjectId;
  appointmentTypeId: Types.ObjectId;
  startAt: Date;
  endAt: Date;
  status: AppointmentStatus;
  confirmationStatus: ConfirmationStatus;
  location: string | null;
  notes: string | null;
  revenueAmount: number;
  isRecurringInstance: boolean;
  recurringSeriesId: Types.ObjectId | null;
  cancelledReason: string | null;
  createdBy: Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

const appointmentSchema = new Schema<Appointment>(
  {
    customerId: { type: Schema.Types.ObjectId, required: true, ref: "Customer" },
    staffId: { type: Schema.Types.ObjectId, required: true, ref: "User" },
    appointmentTypeId: { type: Schema.Types.ObjectId, required: true, ref: "AppointmentType" },
    startAt: { type: Date, required: true },
    endAt: { type: Date, required: true },
    status: { type: String, required: true, enum: APPOINTMENT_STATUSES, default: "scheduled" },
    confirmationStatus: {
      type: String,
      required: true,
      enum: CONFIRMATION_STATUSES,
      default: "pending"
    },
    location: { type: String, required: false, default: null, trim: true },
    notes: { type: String, required: false, default: null, trim: true },
    revenueAmount: { type: Number, required: true, default: 0 },
    isRecurringInstance: { type: Boolean, required: true, default: false },
    recurringSeriesId: { type: Schema.Types.ObjectId, required: false, ref: "RecurringSeries", default: null },
    cancelledReason: { type: String, required: false, default: null, trim: true },
    createdBy: { type: Schema.Types.ObjectId, required: true, ref: "User" }
  },
  buildSchemaOptions("appointments") as any
);

appointmentSchema.index({ customerId: 1 });
appointmentSchema.index({ staffId: 1 });
appointmentSchema.index({ startAt: 1 });
appointmentSchema.index({ endAt: 1 });
appointmentSchema.index({ staffId: 1, startAt: 1 });
appointmentSchema.index({ customerId: 1, startAt: 1 });
appointmentSchema.index({ status: 1 });

export type AppointmentDocument = HydratedDocument<Appointment>;

export const AppointmentModel = model<Appointment>("Appointment", appointmentSchema);

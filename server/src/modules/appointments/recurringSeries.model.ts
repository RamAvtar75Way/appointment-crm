import { Schema, model, Types, type HydratedDocument } from "mongoose";
import { buildSchemaOptions, subSchemaOptions } from "../../common/db/schema.js";
import { RECURRENCE_FREQUENCIES, type RecurrenceFrequency } from "../../common/types/enums.js";

export interface RecurringRule {
  frequency: RecurrenceFrequency;
  interval: number;
  count: number | null;
  until: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

export interface RecurringSeries {
  customerId: Types.ObjectId;
  staffId: Types.ObjectId;
  appointmentTypeId: Types.ObjectId;
  rule: RecurringRule;
  nextRunAt: Date;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const recurringRuleSchema = new Schema<RecurringRule>(
  {
    frequency: { type: String, required: true, enum: RECURRENCE_FREQUENCIES },
    interval: { type: Number, required: true },
    count: { type: Number, required: false, default: null },
    until: { type: Date, required: false, default: null }
  },
  subSchemaOptions as any
);

const recurringSeriesSchema = new Schema<RecurringSeries>(
  {
    customerId: { type: Schema.Types.ObjectId, required: true, ref: "Customer" },
    staffId: { type: Schema.Types.ObjectId, required: true, ref: "User" },
    appointmentTypeId: { type: Schema.Types.ObjectId, required: true, ref: "AppointmentType" },
    rule: { type: recurringRuleSchema, required: true },
    nextRunAt: { type: Date, required: true },
    isActive: { type: Boolean, required: true, default: true }
  },
  buildSchemaOptions("recurring_series") as any
);

recurringSeriesSchema.index({ nextRunAt: 1 });

export type RecurringSeriesDocument = HydratedDocument<RecurringSeries>;

export const RecurringSeriesModel = model<RecurringSeries>("RecurringSeries", recurringSeriesSchema);

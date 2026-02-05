import { Schema, model, type HydratedDocument } from "mongoose";
import { buildSchemaOptions } from "../../common/db/schema.js";

export interface AnalyticsDailySnapshot {
  date: Date;
  totalAppointments: number;
  completedAppointments: number;
  cancelledAppointments: number;
  noShowAppointments: number;
  revenueTotal: number;
  createdAt: Date;
  updatedAt: Date;
}

const analyticsDailySchema = new Schema<AnalyticsDailySnapshot>(
  {
    date: { type: Date, required: true },
    totalAppointments: { type: Number, required: true, default: 0 },
    completedAppointments: { type: Number, required: true, default: 0 },
    cancelledAppointments: { type: Number, required: true, default: 0 },
    noShowAppointments: { type: Number, required: true, default: 0 },
    revenueTotal: { type: Number, required: true, default: 0 }
  },
  buildSchemaOptions("analytics_daily") as any
);

analyticsDailySchema.index({ date: 1 }, { unique: true });

export type AnalyticsDailyDocument = HydratedDocument<AnalyticsDailySnapshot>;

export const AnalyticsDailyModel = model<AnalyticsDailySnapshot>(
  "AnalyticsDaily",
  analyticsDailySchema
);

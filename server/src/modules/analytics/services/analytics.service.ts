import { AppError } from "../../../common/utils/error.js";
import { AppointmentModel } from "../../appointments/appointment.model.js";
import type { AnalyticsOverviewDTO, StaffMetricDTO } from "shared-types";
import { Types } from "mongoose";

const parseDate = (value?: string, fallback?: Date): Date => {
  if (!value) {
    if (!fallback) {
      throw new AppError("Invalid date", 400, "INVALID_DATE");
    }
    return fallback;
  }
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    throw new AppError("Invalid date", 400, "INVALID_DATE");
  }
  return date;
};

const buildRange = (start?: string, end?: string): { start: Date; end: Date } => {
  const now = new Date();
  const defaultStart = new Date(now);
  defaultStart.setDate(defaultStart.getDate() - 30);
  const startDate = parseDate(start, defaultStart);
  const endDate = parseDate(end, now);
  if (endDate < startDate) {
    throw new AppError("Invalid date range", 400, "INVALID_RANGE");
  }
  return { start: startDate, end: endDate };
};

const buildMatch = (start: Date, end: Date): Record<string, unknown> => ({
  startAt: { $gte: start, $lte: end }
});

export const analyticsService = {
  getOverview: async (start?: string, end?: string): Promise<AnalyticsOverviewDTO> => {
    const range = buildRange(start, end);
    const match = buildMatch(range.start, range.end);

    const statusAgg = await AppointmentModel.aggregate<{ _id: string; count: number }>([
      { $match: match },
      { $group: { _id: "$status", count: { $sum: 1 } } }
    ]);

    const statusCounts = statusAgg.reduce<Record<string, number>>((acc, curr) => {
      acc[curr._id] = curr.count;
      return acc;
    }, {});

    const completed = statusCounts.completed ?? 0;
    const cancelled = statusCounts.cancelled ?? 0;
    const noShowCount = statusCounts.no_show ?? 0;
    const totalForRate = completed + cancelled + noShowCount;
    const noShowRate = totalForRate === 0 ? 0 : noShowCount / totalForRate;

    const revenueAgg = await AppointmentModel.aggregate<{ _id: string; revenue: number; count: number }>([
      { $match: { ...match, status: "completed" } },
      {
        $group: {
          _id: "$appointmentTypeId",
          revenue: { $sum: "$revenueAmount" },
          count: { $sum: 1 }
        }
      },
      { $sort: { revenue: -1 } }
    ]);

    const revenueByType = revenueAgg.map((row) => ({
      appointmentTypeId: row._id.toString(),
      revenue: row.revenue,
      count: row.count
    }));

    const staffAgg = await AppointmentModel.aggregate<{
      _id: Types.ObjectId;
      total: number;
      completed: number;
      cancelled: number;
      noShow: number;
      revenue: number;
    }>([
      { $match: match },
      {
        $group: {
          _id: "$staffId",
          total: { $sum: 1 },
          completed: { $sum: { $cond: [{ $eq: ["$status", "completed"] }, 1, 0] } },
          cancelled: { $sum: { $cond: [{ $eq: ["$status", "cancelled"] }, 1, 0] } },
          noShow: { $sum: { $cond: [{ $eq: ["$status", "no_show"] }, 1, 0] } },
          revenue: {
            $sum: {
              $cond: [{ $eq: ["$status", "completed"] }, "$revenueAmount", 0]
            }
          }
        }
      },
      { $sort: { total: -1 } }
    ]);

    const staffMetrics: StaffMetricDTO[] = staffAgg.map((row) => {
      const totalForRate = row.completed + row.cancelled + row.noShow;
      const rate = totalForRate === 0 ? 0 : row.noShow / totalForRate;
      return {
        staffId: row._id.toString(),
        total: row.total,
        completed: row.completed,
        cancelled: row.cancelled,
        revenue: row.revenue,
        noShowRate: rate
      };
    });

    const totalAppointments = statusAgg.reduce((sum, item) => sum + item.count, 0);
    const totalRevenue = revenueByType.reduce((sum, item) => sum + item.revenue, 0);

    return {
      range: {
        start: range.start.toISOString(),
        end: range.end.toISOString()
      },
      totals: {
        total: totalAppointments,
        completed,
        cancelled,
        revenue: totalRevenue
      },
      noShow: {
        noShowCount,
        totalCount: totalForRate,
        rate: noShowRate
      },
      revenueByType,
      staffMetrics
    };
  }
};

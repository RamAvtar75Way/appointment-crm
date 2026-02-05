import { Types } from "mongoose";
import { AppError } from "../../common/utils/error.js";
import type { ConflictErrorDTO } from "shared-types";
import { AppointmentModel } from "./appointment.model.js";
import { StaffModel } from "../staff/staff.model.js";

export type ConflictOptions = {
  excludeId?: Types.ObjectId;
  excludeSeriesId?: Types.ObjectId;
};

const buildConflictError = (reason: ConflictErrorDTO["reason"], detail: string): AppError => {
  return new AppError(detail, 409, reason);
};

const checkAvailability = (
  availability: { dayOfWeek: number; startMinutes: number; endMinutes: number }[],
  startAt: Date,
  endAt: Date
): boolean => {
  const day = startAt.getDay();
  const slots = availability.filter((slot) => slot.dayOfWeek === day);
  if (slots.length === 0) {
    return false;
  }

  const startMinutes = startAt.getHours() * 60 + startAt.getMinutes();
  const endMinutes = endAt.getHours() * 60 + endAt.getMinutes();

  return slots.some((slot) => slot.startMinutes <= startMinutes && slot.endMinutes >= endMinutes);
};

export const detectConflicts = async (
  staffId: Types.ObjectId,
  startAt: Date,
  endAt: Date,
  options: ConflictOptions = {}
): Promise<void> => {
  if (endAt <= startAt) {
    throw buildConflictError("TIME_WINDOW_INVALID", "End time must be after start time");
  }

  const staff = await StaffModel.findOne({ userId: staffId });
  if (!staff) {
    throw new AppError("Staff not found", 404, "STAFF_NOT_FOUND");
  }

  if (!checkAvailability(staff.availability, startAt, endAt)) {
    throw buildConflictError("OUTSIDE_AVAILABILITY", "Staff is not available during that time");
  }

  const conflictFilter: Record<string, unknown> = {
    staffId,
    startAt: { $lt: endAt },
    endAt: { $gt: startAt },
    status: { $ne: "cancelled" }
  };

  const excludeIds = [options.excludeId, options.excludeSeriesId].filter(
    (value): value is Types.ObjectId => Boolean(value)
  );

  if (excludeIds.length > 0) {
    conflictFilter._id = { $nin: excludeIds };
  }

  if (options.excludeSeriesId) {
    conflictFilter.recurringSeriesId = { $ne: options.excludeSeriesId };
  }

  const existing = await AppointmentModel.findOne(conflictFilter);
  if (existing) {
    throw buildConflictError("TIME_CONFLICT", "Staff already has an overlapping appointment");
  }
};

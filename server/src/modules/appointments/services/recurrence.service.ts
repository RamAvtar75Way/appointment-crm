import { AppointmentModel, type AppointmentDocument } from "../appointment.model.js";
import type { RecurrenceRuleDTO } from "shared-types";
import { Types } from "mongoose";
import { detectConflicts } from "../appointment.conflicts.js";
import { scheduleRemindersForAppointment } from "../../reminders/reminder.scheduler.js";

const HORIZON_DAYS = 90;
const MAX_OCCURRENCES = 200;

export type Occurrence = {
  startAt: Date;
  endAt: Date;
};

const startOfDay = (date: Date): Date => {
  const next = new Date(date);
  next.setHours(0, 0, 0, 0);
  return next;
};

const addDays = (date: Date, days: number): Date => {
  const next = new Date(date);
  next.setDate(next.getDate() + days);
  return next;
};

const startOfWeek = (date: Date): Date => {
  const base = startOfDay(date);
  const day = base.getDay();
  return addDays(base, -day);
};

const diffInDays = (start: Date, end: Date): number => {
  const ms = startOfDay(end).getTime() - startOfDay(start).getTime();
  return Math.floor(ms / (24 * 60 * 60 * 1000));
};

const diffInWeeks = (start: Date, end: Date): number => {
  const startWeek = startOfWeek(start).getTime();
  const endWeek = startOfWeek(end).getTime();
  return Math.floor((endWeek - startWeek) / (7 * 24 * 60 * 60 * 1000));
};

const diffInMonths = (start: Date, end: Date): number => {
  return end.getFullYear() * 12 + end.getMonth() - (start.getFullYear() * 12 + start.getMonth());
};

const getOccurrenceStart = (day: Date, baseStart: Date): Date => {
  const start = new Date(day);
  start.setHours(
    baseStart.getHours(),
    baseStart.getMinutes(),
    baseStart.getSeconds(),
    baseStart.getMilliseconds()
  );
  return start;
};

const matchesRule = (day: Date, baseStart: Date, rule: RecurrenceRuleDTO): boolean => {
  const frequency = rule.frequency;

  if (frequency === "daily") {
    const diff = diffInDays(baseStart, day);
    return diff > 0 && diff % rule.interval === 0;
  }

  if (frequency === "weekly") {
    const diff = diffInWeeks(baseStart, day);
    return diff >= 0 && diff % rule.interval === 0 && day.getDay() === baseStart.getDay();
  }

  const diff = diffInMonths(baseStart, day);
  return diff >= 0 && diff % rule.interval === 0 && day.getDate() === baseStart.getDate();
};

const normalizeRule = (rule: RecurrenceRuleDTO): RecurrenceRuleDTO => {
  return {
    ...rule,
    interval: Math.max(1, Math.floor(rule.interval))
  };
};

export const recurrenceService = {
  generateOccurrences: (baseStart: Date, baseEnd: Date, rule: RecurrenceRuleDTO): Occurrence[] => {
    const normalized = normalizeRule(rule);
    const durationMs = baseEnd.getTime() - baseStart.getTime();
    const startDay = startOfDay(baseStart);

    const untilDate = normalized.until ? new Date(normalized.until) : null;
    const horizon = addDays(startDay, HORIZON_DAYS);
    const maxDate = untilDate && untilDate < horizon ? untilDate : horizon;

    const maxOccurrences = normalized.count
      ? Math.max(0, normalized.count - 1)
      : MAX_OCCURRENCES;

    const occurrences: Occurrence[] = [];

    for (let cursor = addDays(startDay, 1); occurrences.length < maxOccurrences; cursor = addDays(cursor, 1)) {
      if (!normalized.count && cursor > maxDate) {
        break;
      }

      if (untilDate && cursor > untilDate) {
        break;
      }
      if (!matchesRule(cursor, baseStart, normalized)) {
        continue;
      }

      const startAt = getOccurrenceStart(cursor, baseStart);
      const endAt = new Date(startAt.getTime() + durationMs);

      occurrences.push({ startAt, endAt });
    }

    return occurrences;
  },

  expandFutureAppointments: async (
    appointment: AppointmentDocument,
    rule: RecurrenceRuleDTO
  ): Promise<void> => {
    if (appointment.status !== "scheduled" && appointment.status !== "confirmed") {
      return;
    }

    const occurrences = recurrenceService.generateOccurrences(
      appointment.startAt,
      appointment.endAt,
      rule
    );

    const seriesId = appointment.recurringSeriesId ?? appointment._id;

    for (const occurrence of occurrences) {
      await detectConflicts(appointment.staffId, occurrence.startAt, occurrence.endAt, {
        excludeSeriesId: seriesId
      });
    }

    const now = new Date();

    await AppointmentModel.deleteMany({
      recurringSeriesId: seriesId,
      startAt: { $gte: now }
    });

    if (occurrences.length === 0) {
      return;
    }

    const payloads = occurrences.map((occurrence) => ({
      customerId: appointment.customerId,
      staffId: appointment.staffId,
      appointmentTypeId: appointment.appointmentTypeId,
      startAt: occurrence.startAt,
      endAt: occurrence.endAt,
      status: appointment.status,
      confirmationStatus: appointment.confirmationStatus,
      location: appointment.location,
      notes: appointment.notes,
      revenueAmount: appointment.revenueAmount,
      isRecurringInstance: true,
      recurringSeriesId: seriesId,
      cancelledReason: null,
      createdBy: appointment.createdBy
    }));

    const created = await AppointmentModel.insertMany(payloads);

    await Promise.all(created.map((doc) => scheduleRemindersForAppointment(doc)));
  },

  clearFutureAppointments: async (seriesId: Types.ObjectId): Promise<void> => {
    const now = new Date();
    await AppointmentModel.deleteMany({
      recurringSeriesId: seriesId,
      startAt: { $gte: now }
    });
  }
};

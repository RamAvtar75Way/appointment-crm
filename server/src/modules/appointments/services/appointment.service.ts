import { Types } from "mongoose";
import { AppError } from "../../../common/utils/error.js";
import { AppointmentModel, type AppointmentDocument } from "../appointment.model.js";
import type { CreateAppointmentBody, UpdateAppointmentBody } from "../appointment.schema.js";
import type { AppointmentDTO } from "shared-types";
import { cancelRemindersForAppointment, scheduleRemindersForAppointment } from "../../reminders/reminder.scheduler.js";
import { detectConflicts } from "../appointment.conflicts.js";
import { rescheduleAppointment } from "../appointment.reschedule.js";
import { waitlistService } from "../../waitlist/services/waitlist.service.js";
import { followupService } from "../../followups/services/followup.service.js";

type PaginationResult = {
  items: AppointmentDTO[];
  page: number;
  limit: number;
  total: number;
  totalPages: number;
};

const mapAppointment = (appointment: AppointmentDocument): AppointmentDTO => ({
  id: appointment._id.toString(),
  customerId: appointment.customerId.toString(),
  staffId: appointment.staffId.toString(),
  appointmentTypeId: appointment.appointmentTypeId.toString(),
  startAt: appointment.startAt.toISOString(),
  endAt: appointment.endAt.toISOString(),
  status: appointment.status,
  confirmationStatus: appointment.confirmationStatus,
  location: appointment.location ?? null,
  notes: appointment.notes ?? null,
  revenueAmount: appointment.revenueAmount,
  isRecurringInstance: appointment.isRecurringInstance,
  recurringSeriesId: appointment.recurringSeriesId ? appointment.recurringSeriesId.toString() : null,
  cancelledReason: appointment.cancelledReason ?? null,
  createdBy: appointment.createdBy.toString(),
  createdAt: appointment.createdAt.toISOString(),
  updatedAt: appointment.updatedAt.toISOString()
});

const parseDate = (value: string): Date => {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    throw new AppError("Invalid date", 400, "INVALID_DATE");
  }
  return date;
};

const ensureObjectId = (id: string, code: string): Types.ObjectId => {
  if (!Types.ObjectId.isValid(id)) {
    throw new AppError("Invalid id", 400, code);
  }
  return new Types.ObjectId(id);
};

export const appointmentService = {
  list: async (page: number, limit: number, staffId?: string, customerId?: string): Promise<PaginationResult> => {
    const filter: Record<string, unknown> = {};
    if (staffId) {
      filter.staffId = ensureObjectId(staffId, "INVALID_STAFF_ID");
    }
    if (customerId) {
      filter.customerId = ensureObjectId(customerId, "INVALID_CUSTOMER_ID");
    }

    const total = await AppointmentModel.countDocuments(filter);
    const totalPages = Math.max(1, Math.ceil(total / limit));
    const safePage = Math.min(page, totalPages);
    const skip = (safePage - 1) * limit;

    const appointments = await AppointmentModel.find(filter)
      .sort({ startAt: -1 })
      .skip(skip)
      .limit(limit);

    return {
      items: appointments.map(mapAppointment),
      page: safePage,
      limit,
      total,
      totalPages
    };
  },

  getById: async (id: string): Promise<AppointmentDTO> => {
    const appointmentId = ensureObjectId(id, "INVALID_APPOINTMENT_ID");
    const appointment = await AppointmentModel.findById(appointmentId);
    if (!appointment) {
      throw new AppError("Appointment not found", 404, "APPOINTMENT_NOT_FOUND");
    }
    return mapAppointment(appointment);
  },

  create: async (payload: CreateAppointmentBody): Promise<AppointmentDTO> => {
    const staffObjectId = ensureObjectId(payload.staffId, "INVALID_STAFF_ID");
    const customerObjectId = ensureObjectId(payload.customerId, "INVALID_CUSTOMER_ID");
    const appointmentTypeId = ensureObjectId(payload.appointmentTypeId, "INVALID_APPOINTMENT_TYPE_ID");
    const createdBy = ensureObjectId(payload.createdBy, "INVALID_USER_ID");
    const recurringSeriesId = payload.recurringSeriesId
      ? ensureObjectId(payload.recurringSeriesId, "INVALID_RECURRING_SERIES_ID")
      : null;
    const startAt = parseDate(payload.startAt);
    const endAt = parseDate(payload.endAt);

    await detectConflicts(staffObjectId, startAt, endAt);

    const appointment = await AppointmentModel.create({
      customerId: customerObjectId,
      staffId: staffObjectId,
      appointmentTypeId,
      startAt,
      endAt,
      status: payload.status ?? "scheduled",
      confirmationStatus: payload.confirmationStatus ?? "pending",
      location: payload.location ?? null,
      notes: payload.notes ?? null,
      revenueAmount: payload.revenueAmount ?? 0,
      isRecurringInstance: payload.isRecurringInstance ?? false,
      recurringSeriesId,
      cancelledReason: payload.cancelledReason ?? null,
      createdBy
    });

    if (appointment.status !== "cancelled") {
      await scheduleRemindersForAppointment(appointment);
    }

    return mapAppointment(appointment);
  },

  update: async (id: string, payload: UpdateAppointmentBody): Promise<AppointmentDTO> => {
    const appointmentId = ensureObjectId(id, "INVALID_APPOINTMENT_ID");
    const appointment = await AppointmentModel.findById(appointmentId);
    if (!appointment) {
      throw new AppError("Appointment not found", 404, "APPOINTMENT_NOT_FOUND");
    }

    const staffId = payload.staffId ? ensureObjectId(payload.staffId, "INVALID_STAFF_ID") : appointment.staffId;
    const customerId = payload.customerId
      ? ensureObjectId(payload.customerId, "INVALID_CUSTOMER_ID")
      : appointment.customerId;
    const appointmentTypeId = payload.appointmentTypeId
      ? ensureObjectId(payload.appointmentTypeId, "INVALID_APPOINTMENT_TYPE_ID")
      : appointment.appointmentTypeId;
    const recurringSeriesId = payload.recurringSeriesId
      ? ensureObjectId(payload.recurringSeriesId, "INVALID_RECURRING_SERIES_ID")
      : payload.recurringSeriesId === null
        ? null
        : appointment.recurringSeriesId;

    const startAt = payload.startAt ? parseDate(payload.startAt) : appointment.startAt;
    const endAt = payload.endAt ? parseDate(payload.endAt) : appointment.endAt;

    const scheduleChanged =
      startAt.getTime() !== appointment.startAt.getTime() ||
      endAt.getTime() !== appointment.endAt.getTime() ||
      staffId.toString() !== appointment.staffId.toString();

    if (scheduleChanged) {
      await detectConflicts(staffId, startAt, endAt, { excludeId: appointmentId });
    }

    const originalStatus = appointment.status;

    appointment.staffId = staffId;
    appointment.customerId = customerId;
    appointment.appointmentTypeId = appointmentTypeId;
    appointment.startAt = startAt;
    appointment.endAt = endAt;
    if (payload.status !== undefined) {
      appointment.status = payload.status;
    }
    if (payload.confirmationStatus !== undefined) {
      appointment.confirmationStatus = payload.confirmationStatus;
    }
    if (payload.location !== undefined) {
      appointment.location = payload.location ?? null;
    }
    if (payload.notes !== undefined) {
      appointment.notes = payload.notes ?? null;
    }
    if (payload.revenueAmount !== undefined) {
      appointment.revenueAmount = payload.revenueAmount;
    }
    if (payload.isRecurringInstance !== undefined) {
      appointment.isRecurringInstance = payload.isRecurringInstance;
    }
    if (payload.recurringSeriesId !== undefined) {
      appointment.recurringSeriesId = recurringSeriesId;
    }
    if (payload.cancelledReason !== undefined) {
      appointment.cancelledReason = payload.cancelledReason ?? null;
    }

    await appointment.save();

    const statusCancelled = appointment.status === "cancelled" && originalStatus !== "cancelled";
    const statusCompleted = appointment.status === "completed" && originalStatus !== "completed";

    if (statusCancelled) {
      await cancelRemindersForAppointment(appointment._id.toString());
      try {
        await waitlistService.tryAutoFillFromCancel(appointment._id);
      } catch {
        // Auto-fill should not block cancellation
      }
    } else if (scheduleChanged && appointment.status !== "cancelled") {
      await cancelRemindersForAppointment(appointment._id.toString());
      await scheduleRemindersForAppointment(appointment);
    }

    if (statusCompleted) {
      try {
        await followupService.createFromAppointment(appointment._id);
      } catch {
        // Follow-up creation should not block appointment completion
      }
    }

    return mapAppointment(appointment);
  },

  cancel: async (id: string, reason?: string): Promise<AppointmentDTO> => {
    const appointmentId = ensureObjectId(id, "INVALID_APPOINTMENT_ID");
    const appointment = await AppointmentModel.findById(appointmentId);
    if (!appointment) {
      throw new AppError("Appointment not found", 404, "APPOINTMENT_NOT_FOUND");
    }

    appointment.status = "cancelled";
    appointment.cancelledReason = reason ?? null;
    await appointment.save();
    await cancelRemindersForAppointment(appointment._id.toString());

    try {
      await waitlistService.tryAutoFillFromCancel(appointment._id);
    } catch {
      // Auto-fill should not block cancellation
    }

    return mapAppointment(appointment);
  },

  reschedule: async (id: string, startAt: string, endAt: string, reason?: string): Promise<AppointmentDTO> => {
    const appointmentId = ensureObjectId(id, "INVALID_APPOINTMENT_ID");
    const parsedStart = parseDate(startAt);
    const parsedEnd = parseDate(endAt);

    await rescheduleAppointment({
      appointmentId,
      startAt: parsedStart,
      endAt: parsedEnd,
      reason
    });

    const updated = await AppointmentModel.findById(appointmentId);
    if (!updated) {
      throw new AppError("Appointment not found", 404, "APPOINTMENT_NOT_FOUND");
    }

    return mapAppointment(updated);
  }
};

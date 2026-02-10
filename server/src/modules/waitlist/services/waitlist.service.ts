import { Types } from "mongoose";
import { AppError } from "../../../common/utils/error.js";
import { AppointmentModel } from "../../appointments/appointment.model.js";
import { detectConflicts } from "../../appointments/appointment.conflicts.js";
import { scheduleRemindersForAppointment } from "../../reminders/reminder.scheduler.js";
import { enqueueWaitlistNotification } from "../waitlist.queue.js";
import { WaitlistModel, type WaitlistDocument } from "../waitlist.model.js";
import type { CreateWaitlistBody, UpdateWaitlistBody } from "../waitlist.schema.js";
import type { WaitlistDTO, WaitlistStatus } from "shared-types";

const mapWaitlist = (entry: WaitlistDocument): WaitlistDTO => ({
  id: entry._id.toString(),
  customerId: entry.customerId.toString(),
  appointmentTypeId: entry.appointmentTypeId.toString(),
  preferredStaffIds: entry.preferredStaffIds.map((id: Types.ObjectId) => id.toString()),
  preferredDateFrom: entry.preferredDateFrom.toISOString(),
  preferredDateTo: entry.preferredDateTo.toISOString(),
  priority: entry.priority,
  status: entry.status as WaitlistStatus,
  createdAt: entry.createdAt.toISOString(),
  updatedAt: entry.updatedAt.toISOString()
});

const ensureObjectId = (id: string, code: string): Types.ObjectId => {
  if (!Types.ObjectId.isValid(id)) {
    throw new AppError("Invalid id", 400, code);
  }
  return new Types.ObjectId(id);
};

export const waitlistService = {
  list: async (params: {
    page: number;
    limit: number;
    status?: WaitlistStatus;
    customerId?: string;
  }): Promise<{ items: WaitlistDTO[]; page: number; limit: number; total: number; totalPages: number }> => {
    const filter: Record<string, unknown> = {};
    if (params.status) {
      filter.status = params.status;
    }
    if (params.customerId) {
      filter.customerId = ensureObjectId(params.customerId, "INVALID_CUSTOMER_ID");
    }

    const total = await WaitlistModel.countDocuments(filter);
    const totalPages = Math.max(1, Math.ceil(total / params.limit));
    const safePage = Math.min(params.page, totalPages);
    const skip = (safePage - 1) * params.limit;

    const entries = await WaitlistModel.find(filter)
      .sort({ priority: -1, createdAt: 1 })
      .skip(skip)
      .limit(params.limit);

    return {
      items: entries.map(mapWaitlist),
      page: safePage,
      limit: params.limit,
      total,
      totalPages
    };
  },

  getById: async (id: string): Promise<WaitlistDTO> => {
    const entryId = ensureObjectId(id, "INVALID_ID");
    const entry = await WaitlistModel.findById(entryId);
    if (!entry) {
      throw new AppError("Waitlist entry not found", 404, "WAITLIST_NOT_FOUND");
    }
    return mapWaitlist(entry);
  },

  create: async (payload: CreateWaitlistBody): Promise<WaitlistDTO> => {
    const entry = await WaitlistModel.create({
      customerId: ensureObjectId(payload.customerId, "INVALID_CUSTOMER_ID"),
      appointmentTypeId: ensureObjectId(payload.appointmentTypeId, "INVALID_APPOINTMENT_TYPE_ID"),
      preferredStaffIds: (payload.preferredStaffIds ?? []).map((id) =>
        ensureObjectId(id, "INVALID_STAFF_ID")
      ),
      preferredDateFrom: new Date(payload.preferredDateFrom),
      preferredDateTo: new Date(payload.preferredDateTo),
      priority: payload.priority ?? 0,
      status: payload.status ?? "active"
    });

    return mapWaitlist(entry);
  },

  update: async (id: string, payload: UpdateWaitlistBody): Promise<WaitlistDTO> => {
    const entryId = ensureObjectId(id, "INVALID_ID");
    const entry = await WaitlistModel.findById(entryId);
    if (!entry) {
      throw new AppError("Waitlist entry not found", 404, "WAITLIST_NOT_FOUND");
    }

    if (payload.customerId !== undefined) {
      entry.customerId = ensureObjectId(payload.customerId, "INVALID_CUSTOMER_ID");
    }
    if (payload.appointmentTypeId !== undefined) {
      entry.appointmentTypeId = ensureObjectId(payload.appointmentTypeId, "INVALID_APPOINTMENT_TYPE_ID");
    }
    if (payload.preferredStaffIds !== undefined) {
      entry.preferredStaffIds = payload.preferredStaffIds.map((id) =>
        ensureObjectId(id, "INVALID_STAFF_ID")
      );
    }
    if (payload.preferredDateFrom !== undefined) {
      entry.preferredDateFrom = new Date(payload.preferredDateFrom);
    }
    if (payload.preferredDateTo !== undefined) {
      entry.preferredDateTo = new Date(payload.preferredDateTo);
    }
    if (payload.priority !== undefined) {
      entry.priority = payload.priority;
    }
    if (payload.status !== undefined) {
      entry.status = payload.status;
    }

    await entry.save();
    return mapWaitlist(entry);
  },

  remove: async (id: string): Promise<void> => {
    const entryId = ensureObjectId(id, "INVALID_ID");
    const entry = await WaitlistModel.findById(entryId);
    if (!entry) {
      throw new AppError("Waitlist entry not found", 404, "WAITLIST_NOT_FOUND");
    }
    await entry.deleteOne();
  },

  tryAutoFillFromCancel: async (appointmentId: Types.ObjectId): Promise<void> => {
    const appointment = await AppointmentModel.findById(appointmentId);
    if (!appointment) {
      return;
    }

    const candidates = await WaitlistModel.find({
      status: "active",
      preferredDateFrom: { $lte: appointment.startAt },
      preferredDateTo: { $gte: appointment.endAt },
      $or: [
        { preferredStaffIds: appointment.staffId },
        { preferredStaffIds: { $size: 0 } }
      ]
    }).sort({ priority: -1, createdAt: 1 });

    for (const candidate of candidates) {
      try {
        await detectConflicts(appointment.staffId, appointment.startAt, appointment.endAt, {
          excludeSeriesId: appointment.recurringSeriesId ?? undefined
        });

        const created = await AppointmentModel.create({
          customerId: candidate.customerId,
          staffId: appointment.staffId,
          appointmentTypeId: candidate.appointmentTypeId,
          startAt: appointment.startAt,
          endAt: appointment.endAt,
          status: "scheduled",
          confirmationStatus: "pending",
          location: null,
          notes: null,
          revenueAmount: 0,
          isRecurringInstance: false,
          recurringSeriesId: null,
          cancelledReason: null,
          createdBy: appointment.createdBy
        });

        await scheduleRemindersForAppointment(created);

        candidate.status = "matched";
        await candidate.save();

        await enqueueWaitlistNotification(candidate._id.toString(), created._id.toString());
        return;
      } catch {
        continue;
      }
    }
  }
};

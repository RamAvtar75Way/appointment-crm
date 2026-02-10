import { Types } from "mongoose";
import { AppError } from "../../../common/utils/error.js";
import { FollowupModel, type FollowupTaskDocument } from "../followup.model.js";
import type { PaginationQuery, UpdateFollowupBody } from "../followup.schema.js";
import type { FollowupDTO } from "shared-types";
import { scheduleFollowupReminder, removeFollowupReminder } from "../followup.queue.js";
import { AppointmentModel } from "../../appointments/appointment.model.js";

const DEFAULT_DUE_HOURS = 24;

const mapFollowup = (followup: FollowupTaskDocument): FollowupDTO => ({
  id: followup._id.toString(),
  appointmentId: followup.appointmentId.toString(),
  customerId: followup.customerId.toString(),
  assignedTo: followup.assignedTo.toString(),
  dueAt: followup.dueAt.toISOString(),
  status: followup.status,
  taskType: followup.taskType,
  notes: followup.notes,
  createdAt: followup.createdAt.toISOString(),
  updatedAt: followup.updatedAt.toISOString()
});

const ensureObjectId = (id: string, code: string): Types.ObjectId => {
  if (!Types.ObjectId.isValid(id)) {
    throw new AppError("Invalid id", 400, code);
  }
  return new Types.ObjectId(id);
};

export const followupService = {
  list: async (params: PaginationQuery): Promise<{ items: FollowupDTO[]; page: number; limit: number; total: number; totalPages: number }> => {
    const filter: Record<string, unknown> = {};
    if (params.status) {
      filter.status = params.status;
    }

    const total = await FollowupModel.countDocuments(filter);
    const totalPages = Math.max(1, Math.ceil(total / params.limit));
    const safePage = Math.min(params.page, totalPages);
    const skip = (safePage - 1) * params.limit;

    const items = await FollowupModel.find(filter)
      .sort({ dueAt: 1 })
      .skip(skip)
      .limit(params.limit);

    return {
      items: items.map(mapFollowup),
      page: safePage,
      limit: params.limit,
      total,
      totalPages
    };
  },

  update: async (id: string, payload: UpdateFollowupBody): Promise<FollowupDTO> => {
    const followupId = ensureObjectId(id, "INVALID_ID");
    const followup = await FollowupModel.findById(followupId);
    if (!followup) {
      throw new AppError("Follow-up not found", 404, "FOLLOWUP_NOT_FOUND");
    }

    if (payload.notes !== undefined) {
      followup.notes = payload.notes;
    }

    if (payload.taskType !== undefined) {
      followup.taskType = payload.taskType;
    }

    if (payload.status !== undefined) {
      followup.status = payload.status;
    }

    if (payload.dueAt !== undefined) {
      followup.dueAt = new Date(payload.dueAt);
    }

    if (payload.assignedTo !== undefined) {
      followup.assignedTo = ensureObjectId(payload.assignedTo, "INVALID_USER_ID");
    }

    await followup.save();

    if (payload.status === "done" || payload.status === "skipped") {
      await removeFollowupReminder(followup._id.toString());
    }

    return mapFollowup(followup);
  },

  createFromAppointment: async (appointmentId: Types.ObjectId): Promise<void> => {
    const appointment = await AppointmentModel.findById(appointmentId);
    if (!appointment) {
      return;
    }

    const existing = await FollowupModel.findOne({ appointmentId: appointment._id });
    if (existing) {
      return;
    }

    const dueAt = new Date(appointment.endAt.getTime() + DEFAULT_DUE_HOURS * 60 * 60 * 1000);

    const followup = await FollowupModel.create({
      appointmentId: appointment._id,
      customerId: appointment.customerId,
      assignedTo: appointment.staffId,
      dueAt,
      status: "pending",
      taskType: "email",
      notes: ""
    });

    const delay = dueAt.getTime() - Date.now();
    await scheduleFollowupReminder(followup._id.toString(), delay);
  }
};

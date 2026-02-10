import type { Request, Response } from "express";
import type { ApiSuccess } from "../../../common/types/http.js";
import { AppError } from "../../../common/utils/error.js";
import {
  cancelAppointmentSchema,
  createAppointmentSchema,
  paginationQuerySchema,
  rescheduleAppointmentSchema,
  updateAppointmentSchema,
  type CancelAppointmentBody,
  type CreateAppointmentBody,
  type RescheduleAppointmentBody,
  type UpdateAppointmentBody
} from "../appointment.schema.js";
import { appointmentService } from "../services/appointment.service.js";
import type { AppointmentDTO } from "shared-types";

const parseId = (value: unknown): string => {
  if (typeof value !== "string") {
    throw new AppError("Invalid appointment id", 400, "INVALID_ID");
  }
  return value;
};

type ListResponse = ApiSuccess<{
  items: AppointmentDTO[];
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}>;

type AppointmentResponse = ApiSuccess<{ appointment: AppointmentDTO }>;

export const appointmentController = {
  list: async (req: Request, res: Response<ListResponse>): Promise<void> => {
    const parsed = paginationQuerySchema.safeParse(req.query);
    if (!parsed.success) {
      throw new AppError("Invalid query", 400, "INVALID_QUERY");
    }

    const { page, limit, staffId, customerId } = parsed.data;
    const result = await appointmentService.list(page, limit, staffId, customerId);

    res.status(200).json({ success: true, data: result });
  },

  getById: async (req: Request, res: Response<AppointmentResponse>): Promise<void> => {
    const id = parseId(req.params.id);
    const appointment = await appointmentService.getById(id);
    res.status(200).json({ success: true, data: { appointment } });
  },

  create: async (req: Request<{}, {}, CreateAppointmentBody>, res: Response<AppointmentResponse>): Promise<void> => {
    const parsed = createAppointmentSchema.safeParse({
      ...req.body,
      createdBy: req.user?.id ?? req.body.createdBy
    });
    if (!parsed.success) {
      throw new AppError("Invalid payload", 400, "INVALID_PAYLOAD");
    }

    const appointment = await appointmentService.create(parsed.data);
    res.status(201).json({ success: true, data: { appointment } });
  },

  update: async (req: Request<{ id: string }, {}, UpdateAppointmentBody>, res: Response<AppointmentResponse>): Promise<void> => {
    const id = parseId(req.params.id);
    const parsed = updateAppointmentSchema.safeParse(req.body);
    if (!parsed.success) {
      throw new AppError("Invalid payload", 400, "INVALID_PAYLOAD");
    }

    const appointment = await appointmentService.update(id, parsed.data);
    res.status(200).json({ success: true, data: { appointment } });
  },

  cancel: async (req: Request<{ id: string }, {}, CancelAppointmentBody>, res: Response<AppointmentResponse>): Promise<void> => {
    const id = parseId(req.params.id);
    const parsed = cancelAppointmentSchema.safeParse(req.body);
    if (!parsed.success) {
      throw new AppError("Invalid payload", 400, "INVALID_PAYLOAD");
    }

    const appointment = await appointmentService.cancel(id, parsed.data.reason);
    res.status(200).json({ success: true, data: { appointment } });
  },

  reschedule: async (
    req: Request<{ id: string }, {}, RescheduleAppointmentBody>,
    res: Response<AppointmentResponse>
  ): Promise<void> => {
    const id = parseId(req.params.id);
    const parsed = rescheduleAppointmentSchema.safeParse(req.body);
    if (!parsed.success) {
      throw new AppError("Invalid payload", 400, "INVALID_PAYLOAD");
    }

    const appointment = await appointmentService.reschedule(
      id,
      parsed.data.startAt,
      parsed.data.endAt,
      parsed.data.reason
    );
    res.status(200).json({ success: true, data: { appointment } });
  }
};

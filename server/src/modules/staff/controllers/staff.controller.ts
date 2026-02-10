import type { Request, Response } from "express";
import type { ApiSuccess } from "../../../common/types/http.js";
import { AppError } from "../../../common/utils/error.js";
import {
  createStaffSchema,
  paginationQuerySchema,
  updateStaffSchema,
  type CreateStaffBody,
  type UpdateStaffBody
} from "../staff.schema.js";
import { staffService } from "../services/staff.service.js";
import type { StaffDTO } from "shared-types";

const parseId = (value: unknown): string => {
  if (typeof value !== "string") {
    throw new AppError("Invalid staff id", 400, "INVALID_ID");
  }
  return value;
};

type ListResponse = ApiSuccess<{
  items: StaffDTO[];
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}>;

type StaffResponse = ApiSuccess<{ staff: StaffDTO }>;

type DeleteResponse = ApiSuccess<{ ok: true }>;

export const staffController = {
  list: async (req: Request, res: Response<ListResponse>): Promise<void> => {
    const parsed = paginationQuerySchema.safeParse(req.query);
    if (!parsed.success) {
      throw new AppError("Invalid query", 400, "INVALID_QUERY");
    }

    const { page, limit, search } = parsed.data;
    const trimmedSearch = search?.trim();
    const result = await staffService.list(page, limit, trimmedSearch || undefined);

    res.status(200).json({ success: true, data: result });
  },

  getById: async (req: Request, res: Response<StaffResponse>): Promise<void> => {
    const id = parseId(req.params.id);
    const staff = await staffService.getById(id);
    res.status(200).json({ success: true, data: { staff } });
  },

  create: async (req: Request<{}, {}, CreateStaffBody>, res: Response<StaffResponse>): Promise<void> => {
    const parsed = createStaffSchema.safeParse(req.body);
    if (!parsed.success) {
      throw new AppError("Invalid payload", 400, "INVALID_PAYLOAD");
    }

    const staff = await staffService.create(parsed.data);
    res.status(201).json({ success: true, data: { staff } });
  },

  update: async (req: Request<{ id: string }, {}, UpdateStaffBody>, res: Response<StaffResponse>): Promise<void> => {
    const id = parseId(req.params.id);
    const parsed = updateStaffSchema.safeParse(req.body);
    if (!parsed.success) {
      throw new AppError("Invalid payload", 400, "INVALID_PAYLOAD");
    }

    const staff = await staffService.update(id, parsed.data);
    res.status(200).json({ success: true, data: { staff } });
  },

  remove: async (req: Request, res: Response<DeleteResponse>): Promise<void> => {
    const id = parseId(req.params.id);
    await staffService.remove(id);
    res.status(200).json({ success: true, data: { ok: true } });
  }
};

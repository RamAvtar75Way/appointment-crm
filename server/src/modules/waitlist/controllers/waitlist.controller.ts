import type { Request, Response } from "express";
import type { ApiSuccess } from "../../../common/types/http.js";
import { AppError } from "../../../common/utils/error.js";
import {
  createWaitlistSchema,
  paginationQuerySchema,
  updateWaitlistSchema,
  type CreateWaitlistBody,
  type UpdateWaitlistBody
} from "../waitlist.schema.js";
import { waitlistService } from "../services/waitlist.service.js";
import type { WaitlistDTO } from "shared-types";

const parseId = (value: unknown): string => {
  if (typeof value !== "string") {
    throw new AppError("Invalid id", 400, "INVALID_ID");
  }
  return value;
};

type ListResponse = ApiSuccess<{
  items: WaitlistDTO[];
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}>;

type EntryResponse = ApiSuccess<{ entry: WaitlistDTO }>;

type DeleteResponse = ApiSuccess<{ ok: true }>;

export const waitlistController = {
  list: async (req: Request, res: Response<ListResponse>): Promise<void> => {
    const parsed = paginationQuerySchema.safeParse(req.query);
    if (!parsed.success) {
      throw new AppError("Invalid query", 400, "INVALID_QUERY");
    }

    const { page, limit, status, customerId } = parsed.data;
    const result = await waitlistService.list({ page, limit, status, customerId });

    res.status(200).json({ success: true, data: result });
  },

  getById: async (req: Request, res: Response<EntryResponse>): Promise<void> => {
    const id = parseId(req.params.id);
    const entry = await waitlistService.getById(id);
    res.status(200).json({ success: true, data: { entry } });
  },

  create: async (req: Request<{}, {}, CreateWaitlistBody>, res: Response<EntryResponse>): Promise<void> => {
    const parsed = createWaitlistSchema.safeParse(req.body);
    if (!parsed.success) {
      throw new AppError("Invalid payload", 400, "INVALID_PAYLOAD");
    }

    const entry = await waitlistService.create(parsed.data);
    res.status(201).json({ success: true, data: { entry } });
  },

  update: async (req: Request<{ id: string }, {}, UpdateWaitlistBody>, res: Response<EntryResponse>): Promise<void> => {
    const id = parseId(req.params.id);
    const parsed = updateWaitlistSchema.safeParse(req.body);
    if (!parsed.success) {
      throw new AppError("Invalid payload", 400, "INVALID_PAYLOAD");
    }

    const entry = await waitlistService.update(id, parsed.data);
    res.status(200).json({ success: true, data: { entry } });
  },

  remove: async (req: Request, res: Response<DeleteResponse>): Promise<void> => {
    const id = parseId(req.params.id);
    await waitlistService.remove(id);
    res.status(200).json({ success: true, data: { ok: true } });
  }
};

import type { Request, Response } from "express";
import type { ApiSuccess } from "../../../common/types/http.js";
import { AppError } from "../../../common/utils/error.js";
import { paginationQuerySchema, updateFollowupSchema, type UpdateFollowupBody } from "../followup.schema.js";
import { followupService } from "../services/followup.service.js";
import type { FollowupDTO } from "shared-types";

const parseId = (value: unknown): string => {
  if (typeof value !== "string") {
    throw new AppError("Invalid id", 400, "INVALID_ID");
  }
  return value;
};

type ListResponse = ApiSuccess<{
  items: FollowupDTO[];
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}>;

type FollowupResponse = ApiSuccess<{ followup: FollowupDTO }>;

export const followupController = {
  list: async (req: Request, res: Response<ListResponse>): Promise<void> => {
    const parsed = paginationQuerySchema.safeParse(req.query);
    if (!parsed.success) {
      throw new AppError("Invalid query", 400, "INVALID_QUERY");
    }

    const result = await followupService.list(parsed.data);
    res.status(200).json({ success: true, data: result });
  },

  update: async (req: Request<{ id: string }, {}, UpdateFollowupBody>, res: Response<FollowupResponse>): Promise<void> => {
    const id = parseId(req.params.id);
    const parsed = updateFollowupSchema.safeParse(req.body);
    if (!parsed.success) {
      throw new AppError("Invalid payload", 400, "INVALID_PAYLOAD");
    }

    const followup = await followupService.update(id, parsed.data);
    res.status(200).json({ success: true, data: { followup } });
  }
};

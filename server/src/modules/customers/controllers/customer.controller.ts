import type { Request, Response } from "express";
import type { ApiSuccess } from "../../../common/types/http.js";
import { AppError } from "../../../common/utils/error.js";
import {
  addNoteSchema,
  createCustomerSchema,
  paginationQuerySchema,
  updateCustomerSchema,
  type AddNoteBody,
  type CreateCustomerBody,
  type UpdateCustomerBody
} from "../customer.schema.js";
import { customerService } from "../services/customer.service.js";
import type { CustomerDTO } from "shared-types";

const parseId = (value: unknown): string => {
  if (typeof value !== "string") {
    throw new AppError("Invalid customer id", 400, "INVALID_ID");
  }
  return value;
};

type ListResponse = ApiSuccess<{
  items: CustomerDTO[];
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}>;

type CustomerResponse = ApiSuccess<{ customer: CustomerDTO }>;

type DeleteResponse = ApiSuccess<{ ok: true }>;

export const customerController = {
  list: async (req: Request, res: Response<ListResponse>): Promise<void> => {
    const parsed = paginationQuerySchema.safeParse(req.query);
    if (!parsed.success) {
      throw new AppError("Invalid query", 400, "INVALID_QUERY");
    }

    const { page, limit, search } = parsed.data;
    const trimmedSearch = search?.trim();
    const result = await customerService.list(page, limit, trimmedSearch || undefined);

    res.status(200).json({ success: true, data: result });
  },

  getById: async (req: Request, res: Response<CustomerResponse>): Promise<void> => {
    const id = parseId(req.params.id);
    const customer = await customerService.getById(id);
    res.status(200).json({ success: true, data: { customer } });
  },

  create: async (req: Request<{}, {}, CreateCustomerBody>, res: Response<CustomerResponse>): Promise<void> => {
    const parsed = createCustomerSchema.safeParse({
      ...req.body,
      createdBy: req.user?.id ?? req.body.createdBy
    });
    if (!parsed.success) {
      throw new AppError("Invalid payload", 400, "INVALID_PAYLOAD");
    }

    const customer = await customerService.create(parsed.data);
    res.status(201).json({ success: true, data: { customer } });
  },

  update: async (req: Request<{ id: string }, {}, UpdateCustomerBody>, res: Response<CustomerResponse>): Promise<void> => {
    const id = parseId(req.params.id);
    const parsed = updateCustomerSchema.safeParse(req.body);
    if (!parsed.success) {
      throw new AppError("Invalid payload", 400, "INVALID_PAYLOAD");
    }

    const customer = await customerService.update(id, parsed.data);
    res.status(200).json({ success: true, data: { customer } });
  },

  remove: async (req: Request, res: Response<DeleteResponse>): Promise<void> => {
    const id = parseId(req.params.id);
    await customerService.remove(id);
    res.status(200).json({ success: true, data: { ok: true } });
  },

  addNote: async (req: Request<{ id: string }, {}, AddNoteBody>, res: Response<CustomerResponse>): Promise<void> => {
    const id = parseId(req.params.id);
    const parsed = addNoteSchema.safeParse({
      ...req.body,
      createdBy: req.user?.id ?? req.body.createdBy
    });
    if (!parsed.success) {
      throw new AppError("Invalid payload", 400, "INVALID_PAYLOAD");
    }

    const customer = await customerService.addNote(id, parsed.data.body, parsed.data.createdBy);
    res.status(200).json({ success: true, data: { customer } });
  }
};

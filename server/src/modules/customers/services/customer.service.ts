import { Types } from "mongoose";
import { AppError } from "../../../common/utils/error.js";
import { CustomerModel, type CustomerDocument, type CustomerNoteDocument } from "../customer.model.js";
import type { CreateCustomerBody, UpdateCustomerBody } from "../customer.schema.js";
import type { CustomerDTO, CustomerNoteDTO } from "shared-types";

type PaginationResult = {
  items: CustomerDTO[];
  page: number;
  limit: number;
  total: number;
  totalPages: number;
};

const mapNote = (note: CustomerNoteDocument): CustomerNoteDTO => ({
  id: note._id.toString(),
  body: note.body,
  createdAt: note.createdAt.toISOString(),
  updatedAt: note.updatedAt.toISOString(),
  createdBy: note.createdBy.toString()
});

const mapCustomer = (customer: CustomerDocument): CustomerDTO => ({
  id: customer._id.toString(),
  name: customer.name,
  email: customer.email ?? null,
  phone: customer.phone ?? null,
  company: customer.company ?? null,
  address: customer.address ?? null,
  tags: customer.tags,
  createdBy: customer.createdBy.toString(),
  isActive: customer.isActive,
  notes: customer.notes.map(mapNote),
  createdAt: customer.createdAt.toISOString(),
  updatedAt: customer.updatedAt.toISOString()
});

const ensureObjectId = (value: string, code: string): Types.ObjectId => {
  if (!Types.ObjectId.isValid(value)) {
    throw new AppError("Invalid id", 400, code);
  }
  return new Types.ObjectId(value);
};

export const customerService = {
  list: async (page: number, limit: number, search?: string): Promise<PaginationResult> => {
    const filter = search ? { $text: { $search: search } } : {};
    const total = await CustomerModel.countDocuments(filter);
    const totalPages = Math.max(1, Math.ceil(total / limit));
    const safePage = Math.min(page, totalPages);
    const skip = (safePage - 1) * limit;

    const query = CustomerModel.find(filter)
      .sort(search ? { score: { $meta: "textScore" } } : { createdAt: -1 })
      .skip(skip)
      .limit(limit);

    if (search) {
      query.select({ score: { $meta: "textScore" } });
    }

    const customers = await query.exec();

    return {
      items: customers.map(mapCustomer),
      page: safePage,
      limit,
      total,
      totalPages
    };
  },

  getById: async (id: string): Promise<CustomerDTO> => {
    if (!Types.ObjectId.isValid(id)) {
      throw new AppError("Invalid customer id", 400, "INVALID_ID");
    }

    const customer = await CustomerModel.findById(id);
    if (!customer) {
      throw new AppError("Customer not found", 404, "CUSTOMER_NOT_FOUND");
    }

    return mapCustomer(customer);
  },

  create: async (payload: CreateCustomerBody): Promise<CustomerDTO> => {
    const createdBy = ensureObjectId(payload.createdBy, "INVALID_USER_ID");
    const customer = await CustomerModel.create({
      name: payload.name,
      email: payload.email ? payload.email.toLowerCase().trim() : null,
      phone: payload.phone ?? null,
      company: payload.company ?? null,
      address: payload.address ?? null,
      tags: payload.tags ?? [],
      createdBy,
      isActive: payload.isActive ?? true
    });

    return mapCustomer(customer);
  },

  update: async (id: string, payload: UpdateCustomerBody): Promise<CustomerDTO> => {
    if (!Types.ObjectId.isValid(id)) {
      throw new AppError("Invalid customer id", 400, "INVALID_ID");
    }

    const customer = await CustomerModel.findById(id);
    if (!customer) {
      throw new AppError("Customer not found", 404, "CUSTOMER_NOT_FOUND");
    }

    if (payload.name !== undefined) {
      customer.name = payload.name;
    }
    if (payload.email !== undefined) {
      customer.email = payload.email ? payload.email.toLowerCase().trim() : null;
    }
    if (payload.phone !== undefined) {
      customer.phone = payload.phone ?? null;
    }
    if (payload.company !== undefined) {
      customer.company = payload.company ?? null;
    }
    if (payload.address !== undefined) {
      customer.address = payload.address ?? null;
    }
    if (payload.tags !== undefined) {
      customer.tags = payload.tags;
    }
    if (payload.isActive !== undefined) {
      customer.isActive = payload.isActive;
    }

    await customer.save();

    return mapCustomer(customer);
  },

  remove: async (id: string): Promise<void> => {
    if (!Types.ObjectId.isValid(id)) {
      throw new AppError("Invalid customer id", 400, "INVALID_ID");
    }

    const customer = await CustomerModel.findById(id);
    if (!customer) {
      throw new AppError("Customer not found", 404, "CUSTOMER_NOT_FOUND");
    }

    await customer.deleteOne();
  },

  addNote: async (id: string, body: string, createdBy: string): Promise<CustomerDTO> => {
    if (!Types.ObjectId.isValid(id)) {
      throw new AppError("Invalid customer id", 400, "INVALID_ID");
    }

    const customer = await CustomerModel.findById(id);
    if (!customer) {
      throw new AppError("Customer not found", 404, "CUSTOMER_NOT_FOUND");
    }

    const createdById = ensureObjectId(createdBy, "INVALID_USER_ID");
    const now = new Date();
    const note: CustomerNoteDocument = {
      _id: new Types.ObjectId(),
      body,
      createdAt: now,
      updatedAt: now,
      createdBy: createdById
    };

    customer.notes.push(note);
    await customer.save();

    return mapCustomer(customer);
  }
};

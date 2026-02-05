import { z } from "zod";

export const createCustomerSchema = z.object({
  name: z.string().min(1).max(200),
  email: z.string().email().max(320).nullable().optional(),
  phone: z.string().min(3).max(50).nullable().optional(),
  company: z.string().min(1).max(200).nullable().optional(),
  address: z.string().min(1).max(240).nullable().optional(),
  tags: z.array(z.string().min(1).max(50)).optional(),
  createdBy: z.string().min(1).max(120),
  isActive: z.boolean().optional()
});

export const updateCustomerSchema = createCustomerSchema.partial().omit({ createdBy: true });

export const paginationQuerySchema = z.object({
  page: z
    .string()
    .optional()
    .transform((value) => (value ? Number(value) : 1))
    .refine((value) => Number.isInteger(value) && value > 0, "Invalid page"),
  limit: z
    .string()
    .optional()
    .transform((value) => (value ? Number(value) : 20))
    .refine((value) => Number.isInteger(value) && value > 0 && value <= 100, "Invalid limit"),
  search: z.string().optional()
});

export const addNoteSchema = z.object({
  body: z.string().min(1).max(2000),
  createdBy: z.string().min(1).max(120)
});

export type CreateCustomerBody = z.infer<typeof createCustomerSchema>;
export type UpdateCustomerBody = z.infer<typeof updateCustomerSchema>;
export type PaginationQuery = z.infer<typeof paginationQuerySchema>;
export type AddNoteBody = z.infer<typeof addNoteSchema>;

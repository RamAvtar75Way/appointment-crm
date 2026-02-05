import { z } from "zod";

export const customerSchema = z.object({
  name: z.string().min(1, "Name is required"),
  email: z.string().email("Enter a valid email").optional().or(z.literal("")),
  phone: z.string().min(3, "Phone must be at least 3 characters").optional().or(z.literal("")),
  company: z.string().min(1, "Company is required").optional().or(z.literal(""))
});

export type CustomerFormValues = z.infer<typeof customerSchema>;

export const noteSchema = z.object({
  body: z.string().min(1, "Note is required").max(2000, "Note is too long"),
  createdBy: z.string().optional()
});

export type NoteFormValues = z.infer<typeof noteSchema>;

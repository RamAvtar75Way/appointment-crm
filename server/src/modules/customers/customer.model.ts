import { Schema, model, Types, type HydratedDocument } from "mongoose";
import { buildSchemaOptions, subSchemaOptions } from "../../common/db/schema.js";

export interface CustomerNote {
  _id: Types.ObjectId;
  body: string;
  createdBy: Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

export interface Customer {
  name: string;
  email: string | null;
  phone: string | null;
  company: string | null;
  address: string | null;
  tags: string[];
  createdBy: Types.ObjectId;
  isActive: boolean;
  notes: CustomerNote[];
  createdAt: Date;
  updatedAt: Date;
}

const customerNoteSchema = new Schema<CustomerNote>(
  {
    body: { type: String, required: true, trim: true },
    createdBy: { type: Schema.Types.ObjectId, required: true, ref: "User" }
  },
  subSchemaOptions as any
);

const customerSchema = new Schema<Customer>(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: false, default: null, trim: true, lowercase: true },
    phone: { type: String, required: false, default: null, trim: true },
    company: { type: String, required: false, default: null, trim: true },
    address: { type: String, required: false, default: null, trim: true },
    tags: { type: [String], default: [] },
    createdBy: { type: Schema.Types.ObjectId, required: true, ref: "User" },
    isActive: { type: Boolean, required: true, default: true },
    notes: { type: [customerNoteSchema], default: [] }
  },
  buildSchemaOptions("customers") as any
);

customerSchema.index({ email: 1 });
customerSchema.index({ phone: 1 });
customerSchema.index({ name: "text", email: "text", phone: "text" });
customerSchema.index({ createdBy: 1 });

export type CustomerNoteDocument = CustomerNote;
export type CustomerDocument = HydratedDocument<Customer>;

export const CustomerModel = model<Customer>("Customer", customerSchema);

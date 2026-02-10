import type { SchemaOptions } from "mongoose";

const removeVersionKey = (_doc: unknown, ret: Record<string, unknown>): Record<string, unknown> => {
  delete ret.__v;
  return ret;
};

export const baseSchemaOptions: SchemaOptions = {
  timestamps: true,
  versionKey: false,
  toJSON: {
    transform: removeVersionKey
  }
};

export const buildSchemaOptions = (collection: string): SchemaOptions<any> => ({
  ...baseSchemaOptions,
  collection
});

export const subSchemaOptions: SchemaOptions<any> = {
  timestamps: true,
  versionKey: false,
  toJSON: {
    transform: removeVersionKey
  }
};

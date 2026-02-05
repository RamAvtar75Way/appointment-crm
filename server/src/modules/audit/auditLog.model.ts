import { Schema, model, Types, type HydratedDocument } from "mongoose";
import { buildSchemaOptions } from "../../common/db/schema.js";

export interface AuditLog {
  actorId: Types.ObjectId;
  action: string;
  entityType: string;
  entityId: Types.ObjectId;
  metadata: Record<string, unknown>;
  createdAt: Date;
  updatedAt: Date;
}

const auditLogSchema = new Schema<AuditLog>(
  {
    actorId: { type: Schema.Types.ObjectId, required: true, ref: "User" },
    action: { type: String, required: true },
    entityType: { type: String, required: true },
    entityId: { type: Schema.Types.ObjectId, required: true },
    metadata: { type: Schema.Types.Mixed, required: true, default: {} }
  },
  buildSchemaOptions("audit_logs") as any
);

auditLogSchema.index({ entityType: 1, entityId: 1 });
auditLogSchema.index({ actorId: 1 });
auditLogSchema.index({ createdAt: 1 });

export type AuditLogDocument = HydratedDocument<AuditLog>;

export const AuditLogModel = model<AuditLog>("AuditLog", auditLogSchema);

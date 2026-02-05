import { Schema, model, type HydratedDocument } from "mongoose";
import { buildSchemaOptions } from "../../common/db/schema.js";
import { AUTH_PROVIDERS, USER_ROLES, type AuthProvider, type UserRole } from "./auth.types.js";

export interface User {
  email: string;
  passwordHash: string | null;
  name: string;
  role: UserRole;
  provider: AuthProvider;
  emailVerified: boolean;
  emailVerifiedAt: Date | null;
  lastLoginAt: Date | null;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const userSchema = new Schema<User>(
  {
    email: { type: String, required: true, lowercase: true, trim: true },
    passwordHash: { type: String, required: false, default: null },
    name: { type: String, required: true, trim: true },
    role: { type: String, required: true, enum: USER_ROLES },
    provider: { type: String, required: true, enum: AUTH_PROVIDERS },
    emailVerified: { type: Boolean, required: true, default: false },
    emailVerifiedAt: { type: Date, required: false, default: null },
    lastLoginAt: { type: Date, required: false, default: null },
    isActive: { type: Boolean, required: true, default: true }
  },
  buildSchemaOptions("users") as any
);

userSchema.index({ email: 1 }, { unique: true });
userSchema.index({ role: 1 });

export type UserDocument = HydratedDocument<User>;

export const UserModel = model<User>("User", userSchema);

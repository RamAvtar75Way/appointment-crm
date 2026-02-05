import type { UserRole } from "shared-types";
import { USER_ROLES } from "../constants/roles";

const decodeBase64Url = (value: string): string => {
  const padded = value.replace(/-/g, "+").replace(/_/g, "/").padEnd(Math.ceil(value.length / 4) * 4, "=");
  return atob(padded);
};

export const parseAccessTokenRole = (token: string): UserRole | null => {
  try {
    const payload = token.split(".")[1];
    if (!payload) {
      return null;
    }
    const decoded = decodeBase64Url(payload);
    const data = JSON.parse(decoded) as { role?: string };
    if (data.role && USER_ROLES.includes(data.role as UserRole)) {
      return data.role as UserRole;
    }
    return null;
  } catch {
    return null;
  }
};

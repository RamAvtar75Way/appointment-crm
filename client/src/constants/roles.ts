import type { UserRole } from "shared-types";

export const USER_ROLES = ["admin", "manager", "staff"] as const satisfies readonly UserRole[];

export const ROLE_LABELS: Record<UserRole, string> = {
  admin: "Admin",
  manager: "Manager",
  staff: "Staff"
};

export const DEFAULT_ROLE: UserRole = "staff";

export const ALL_ROLES: UserRole[] = ["admin", "manager", "staff"];
export const MANAGER_ROLES: UserRole[] = ["admin", "manager"];
export const ADMIN_ROLES: UserRole[] = ["admin"];

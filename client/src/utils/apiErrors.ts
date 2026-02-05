import type { ApiErrorDTO } from "shared-types";
import type { BaseQueryError } from "../api/baseQuery";

export const isBaseQueryError = (value: unknown): value is BaseQueryError => {
  return typeof value === "object" && value !== null && "status" in value && "data" in value;
};

export const getApiErrorMessage = (error: BaseQueryError | null | undefined): string | null => {
  if (!error) {
    return null;
  }

  const data = error.data;

  if (data && typeof data === "object" && "error" in data) {
    const payload = data as ApiErrorDTO;
    return payload.error.message;
  }

  if (data && typeof data === "object" && "message" in data) {
    return String((data as { message?: string }).message ?? "Request failed");
  }

  return "Request failed";
};

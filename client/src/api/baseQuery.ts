import type { BaseQueryFn } from "@reduxjs/toolkit/query";
import type { AxiosError, AxiosRequestConfig } from "axios";
import { apiClient, type ApiErrorPayload, type ApiSuccess } from "./client";

export type BaseQueryError = {
  status: number;
  data: ApiErrorPayload | { message: string };
};

export const axiosBaseQuery = (): BaseQueryFn<
  {
    url: string;
    method: AxiosRequestConfig["method"];
    data?: AxiosRequestConfig["data"];
    params?: AxiosRequestConfig["params"];
    headers?: AxiosRequestConfig["headers"];
  },
  unknown,
  BaseQueryError
> => {
  return async ({ url, method, data, params, headers }) => {
    try {
      const result = await apiClient.request<ApiSuccess<unknown>>({
        url,
        method,
        data,
        params,
        headers
      });

      if (!result.data.success) {
        return {
          error: {
            status: result.status,
            data: result.data as unknown as { message: string } | ApiErrorPayload
          }
        };
      }

      return { data: result.data.data };
    } catch (err) {
      const error = err as AxiosError<ApiErrorPayload>;
      if (error.response) {
        return {
          error: {
            status: error.response.status,
            data: error.response.data ?? { message: "Request failed" }
          }
        };
      }

      return {
        error: {
          status: 500,
          data: { message: "Network error" }
        }
      };
    }
  };
};

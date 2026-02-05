import { createApi } from "@reduxjs/toolkit/query/react";
import type { CreateWaitlistDTO, UpdateWaitlistDTO, WaitlistDTO, WaitlistStatus } from "shared-types";
import { axiosBaseQuery } from "./baseQuery";

type WaitlistListResponse = {
  items: WaitlistDTO[];
  page: number;
  limit: number;
  total: number;
  totalPages: number;
};

type WaitlistResponse = {
  entry: WaitlistDTO;
};

type DeleteResponse = {
  ok: true;
};

export const waitlistApi = createApi({
  reducerPath: "waitlistApi",
  baseQuery: axiosBaseQuery(),
  tagTypes: ["Waitlist", "WaitlistEntry"],
  endpoints: (builder) => ({
    listWaitlist: builder.query<
      WaitlistListResponse,
      { page: number; limit: number; status?: WaitlistStatus }
    >({
      query: ({ page, limit, status }) => ({
        url: "/waitlist",
        method: "GET",
        params: { page, limit, status }
      }),
      providesTags: (result) =>
        result
          ? [
              { type: "Waitlist", id: "LIST" },
              ...result.items.map((entry) => ({ type: "WaitlistEntry" as const, id: entry.id }))
            ]
          : [{ type: "Waitlist", id: "LIST" }]
    }),
    createWaitlist: builder.mutation<WaitlistResponse, CreateWaitlistDTO>({
      query: (body) => ({
        url: "/waitlist",
        method: "POST",
        data: body
      }),
      invalidatesTags: [{ type: "Waitlist", id: "LIST" }]
    }),
    updateWaitlist: builder.mutation<WaitlistResponse, { id: string; data: UpdateWaitlistDTO }>({
      query: ({ id, data }) => ({
        url: `/waitlist/${id}`,
        method: "PATCH",
        data
      }),
      invalidatesTags: (_result, _error, { id }) => [
        { type: "WaitlistEntry", id },
        { type: "Waitlist", id: "LIST" }
      ]
    }),
    deleteWaitlist: builder.mutation<DeleteResponse, string>({
      query: (id) => ({
        url: `/waitlist/${id}`,
        method: "DELETE"
      }),
      invalidatesTags: [{ type: "Waitlist", id: "LIST" }]
    })
  })
});

export const {
  useListWaitlistQuery,
  useCreateWaitlistMutation,
  useUpdateWaitlistMutation,
  useDeleteWaitlistMutation
} = waitlistApi;

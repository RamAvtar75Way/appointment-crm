import { createApi } from "@reduxjs/toolkit/query/react";
import type { FollowupDTO, FollowupStatus, UpdateFollowupDTO } from "shared-types";
import { axiosBaseQuery } from "./baseQuery";

type FollowupListResponse = {
  items: FollowupDTO[];
  page: number;
  limit: number;
  total: number;
  totalPages: number;
};

type FollowupResponse = {
  followup: FollowupDTO;
};

export const followupsApi = createApi({
  reducerPath: "followupsApi",
  baseQuery: axiosBaseQuery(),
  tagTypes: ["Followups", "Followup"],
  endpoints: (builder) => ({
    listFollowups: builder.query<
      FollowupListResponse,
      { page: number; limit: number; status?: FollowupStatus }
    >({
      query: ({ page, limit, status }) => ({
        url: "/followups",
        method: "GET",
        params: { page, limit, status }
      }),
      providesTags: (result) =>
        result
          ? [
              { type: "Followups", id: "LIST" },
              ...result.items.map((item) => ({ type: "Followup" as const, id: item.id }))
            ]
          : [{ type: "Followups", id: "LIST" }]
    }),
    updateFollowup: builder.mutation<FollowupResponse, { id: string; data: UpdateFollowupDTO }>({
      query: ({ id, data }) => ({
        url: `/followups/${id}`,
        method: "PATCH",
        data
      }),
      invalidatesTags: (_result, _error, { id }) => [
        { type: "Followup", id },
        { type: "Followups", id: "LIST" }
      ]
    })
  })
});

export const { useListFollowupsQuery, useUpdateFollowupMutation } = followupsApi;

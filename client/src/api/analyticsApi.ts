import { createApi } from "@reduxjs/toolkit/query/react";
import type { AnalyticsOverviewDTO } from "shared-types";
import { axiosBaseQuery } from "./baseQuery";

type OverviewResponse = {
  overview: AnalyticsOverviewDTO;
};

export const analyticsApi = createApi({
  reducerPath: "analyticsApi",
  baseQuery: axiosBaseQuery(),
  endpoints: (builder) => ({
    getOverview: builder.query<OverviewResponse, { start?: string; end?: string }>({
      query: ({ start, end }) => ({
        url: "/analytics/overview",
        method: "GET",
        params: { start, end }
      })
    })
  })
});

export const { useGetOverviewQuery } = analyticsApi;

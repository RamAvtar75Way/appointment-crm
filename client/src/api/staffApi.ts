import { createApi } from "@reduxjs/toolkit/query/react";
import type { CreateStaffDTO, StaffDTO, UpdateStaffDTO } from "shared-types";
import { axiosBaseQuery } from "./baseQuery";

type StaffListResponse = {
  items: StaffDTO[];
  page: number;
  limit: number;
  total: number;
  totalPages: number;
};

type StaffResponse = {
  staff: StaffDTO;
};

type DeleteResponse = {
  ok: true;
};

export const staffApi = createApi({
  reducerPath: "staffApi",
  baseQuery: axiosBaseQuery(),
  tagTypes: ["Staff", "StaffList"],
  endpoints: (builder) => ({
    listStaff: builder.query<StaffListResponse, { page: number; limit: number; search?: string }>({
      query: ({ page, limit, search }) => ({
        url: "/staff",
        method: "GET",
        params: { page, limit, search }
      }),
      providesTags: (result) =>
        result
          ? [
              { type: "StaffList", id: "LIST" },
              ...result.items.map((staff) => ({ type: "Staff" as const, id: staff.id }))
            ]
          : [{ type: "StaffList", id: "LIST" }]
    }),
    getStaff: builder.query<StaffResponse, string>({
      query: (id) => ({
        url: `/staff/${id}`,
        method: "GET"
      }),
      providesTags: (_result, _error, id) => [{ type: "Staff", id }]
    }),
    createStaff: builder.mutation<StaffResponse, CreateStaffDTO>({
      query: (body) => ({
        url: "/staff",
        method: "POST",
        data: body
      }),
      invalidatesTags: [{ type: "StaffList", id: "LIST" }]
    }),
    updateStaff: builder.mutation<StaffResponse, { id: string; data: UpdateStaffDTO }>({
      query: ({ id, data }) => ({
        url: `/staff/${id}`,
        method: "PATCH",
        data
      }),
      invalidatesTags: (_result, _error, { id }) => [
        { type: "Staff", id },
        { type: "StaffList", id: "LIST" }
      ]
    }),
    deleteStaff: builder.mutation<DeleteResponse, string>({
      query: (id) => ({
        url: `/staff/${id}`,
        method: "DELETE"
      }),
      invalidatesTags: [{ type: "StaffList", id: "LIST" }]
    })
  })
});

export const {
  useListStaffQuery,
  useGetStaffQuery,
  useCreateStaffMutation,
  useUpdateStaffMutation,
  useDeleteStaffMutation
} = staffApi;

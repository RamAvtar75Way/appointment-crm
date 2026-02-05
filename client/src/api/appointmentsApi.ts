import { createApi } from "@reduxjs/toolkit/query/react";
import type {
  AppointmentDTO,
  CreateAppointmentDTO,
  RescheduleAppointmentDTO,
  UpdateAppointmentDTO
} from "shared-types";
import { axiosBaseQuery } from "./baseQuery";

type AppointmentListResponse = {
  items: AppointmentDTO[];
  page: number;
  limit: number;
  total: number;
  totalPages: number;
};

type AppointmentResponse = {
  appointment: AppointmentDTO;
};

export const appointmentsApi = createApi({
  reducerPath: "appointmentsApi",
  baseQuery: axiosBaseQuery(),
  tagTypes: ["Appointments", "Appointment"],
  endpoints: (builder) => ({
    listAppointments: builder.query<
      AppointmentListResponse,
      { page: number; limit: number; staffId?: string }
    >({
      query: ({ page, limit, staffId }) => ({
        url: "/appointments",
        method: "GET",
        params: { page, limit, staffId }
      }),
      providesTags: (result) =>
        result
          ? [
              { type: "Appointments", id: "LIST" },
              ...result.items.map((appointment) => ({
                type: "Appointment" as const,
                id: appointment.id
              }))
            ]
          : [{ type: "Appointments", id: "LIST" }]
    }),
    getAppointment: builder.query<AppointmentResponse, string>({
      query: (id) => ({
        url: `/appointments/${id}`,
        method: "GET"
      }),
      providesTags: (_result, _error, id) => [{ type: "Appointment", id }]
    }),
    createAppointment: builder.mutation<AppointmentResponse, CreateAppointmentDTO>({
      query: (body) => ({
        url: "/appointments",
        method: "POST",
        data: body
      }),
      invalidatesTags: [{ type: "Appointments", id: "LIST" }]
    }),
    updateAppointment: builder.mutation<AppointmentResponse, { id: string; data: UpdateAppointmentDTO }>({
      query: ({ id, data }) => ({
        url: `/appointments/${id}`,
        method: "PATCH",
        data
      }),
      invalidatesTags: (_result, _error, { id }) => [
        { type: "Appointment", id },
        { type: "Appointments", id: "LIST" }
      ]
    }),
    cancelAppointment: builder.mutation<AppointmentResponse, { id: string; reason?: string }>({
      query: ({ id, reason }) => ({
        url: `/appointments/${id}/cancel`,
        method: "POST",
        data: { reason }
      }),
      invalidatesTags: (_result, _error, { id }) => [
        { type: "Appointment", id },
        { type: "Appointments", id: "LIST" }
      ]
    }),
    rescheduleAppointment: builder.mutation<
      AppointmentResponse,
      { id: string; data: RescheduleAppointmentDTO }
    >({
      query: ({ id, data }) => ({
        url: `/appointments/${id}/reschedule`,
        method: "POST",
        data
      }),
      invalidatesTags: (_result, _error, { id }) => [
        { type: "Appointment", id },
        { type: "Appointments", id: "LIST" }
      ]
    })
  })
});

export const {
  useListAppointmentsQuery,
  useGetAppointmentQuery,
  useCreateAppointmentMutation,
  useUpdateAppointmentMutation,
  useCancelAppointmentMutation,
  useRescheduleAppointmentMutation
} = appointmentsApi;

import { createApi } from "@reduxjs/toolkit/query/react";
import type {
  CreateReminderTemplateDTO,
  ReminderTemplateDTO,
  UpdateReminderTemplateDTO
} from "shared-types";
import { axiosBaseQuery } from "./baseQuery";

type TemplateListResponse = {
  templates: ReminderTemplateDTO[];
};

type TemplateResponse = {
  template: ReminderTemplateDTO;
};

type DeleteResponse = {
  ok: true;
};

export const remindersApi = createApi({
  reducerPath: "remindersApi",
  baseQuery: axiosBaseQuery(),
  tagTypes: ["ReminderTemplates", "ReminderTemplate"],
  endpoints: (builder) => ({
    listTemplates: builder.query<TemplateListResponse, void>({
      query: () => ({
        url: "/reminders/templates",
        method: "GET"
      }),
      providesTags: (result) =>
        result
          ? [
              { type: "ReminderTemplates", id: "LIST" },
              ...result.templates.map((template) => ({
                type: "ReminderTemplate" as const,
                id: template.id
              }))
            ]
          : [{ type: "ReminderTemplates", id: "LIST" }]
    }),
    getTemplate: builder.query<TemplateResponse, string>({
      query: (id) => ({
        url: `/reminders/templates/${id}`,
        method: "GET"
      }),
      providesTags: (_result, _error, id) => [{ type: "ReminderTemplate", id }]
    }),
    createTemplate: builder.mutation<TemplateResponse, CreateReminderTemplateDTO>({
      query: (body) => ({
        url: "/reminders/templates",
        method: "POST",
        data: body
      }),
      invalidatesTags: [{ type: "ReminderTemplates", id: "LIST" }]
    }),
    updateTemplate: builder.mutation<TemplateResponse, { id: string; data: UpdateReminderTemplateDTO }>({
      query: ({ id, data }) => ({
        url: `/reminders/templates/${id}`,
        method: "PATCH",
        data
      }),
      invalidatesTags: (_result, _error, { id }) => [
        { type: "ReminderTemplate", id },
        { type: "ReminderTemplates", id: "LIST" }
      ]
    }),
    deleteTemplate: builder.mutation<DeleteResponse, string>({
      query: (id) => ({
        url: `/reminders/templates/${id}`,
        method: "DELETE"
      }),
      invalidatesTags: [{ type: "ReminderTemplates", id: "LIST" }]
    })
  })
});

export const {
  useListTemplatesQuery,
  useGetTemplateQuery,
  useCreateTemplateMutation,
  useUpdateTemplateMutation,
  useDeleteTemplateMutation
} = remindersApi;

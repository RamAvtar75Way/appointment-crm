import { createApi } from "@reduxjs/toolkit/query/react";
import type { CreateCustomerDTO, CustomerDTO, UpdateCustomerDTO } from "shared-types";
import { axiosBaseQuery } from "./baseQuery";

type CustomersListResponse = {
  items: CustomerDTO[];
  page: number;
  limit: number;
  total: number;
  totalPages: number;
};

type CustomerResponse = {
  customer: CustomerDTO;
};

type DeleteResponse = {
  ok: true;
};

type AddNoteBody = {
  body: string;
  createdBy?: string;
};

type AddNoteResponse = {
  customer: CustomerDTO;
};

export const customersApi = createApi({
  reducerPath: "customersApi",
  baseQuery: axiosBaseQuery(),
  tagTypes: ["Customers", "Customer"],
  endpoints: (builder) => ({
    listCustomers: builder.query<CustomersListResponse, { page: number; limit: number; search?: string }>({
      query: ({ page, limit, search }) => ({
        url: "/customers",
        method: "GET",
        params: { page, limit, search }
      }),
      providesTags: (result) =>
        result
          ? [
              { type: "Customers", id: "LIST" },
              ...result.items.map((customer) => ({ type: "Customer" as const, id: customer.id }))
            ]
          : [{ type: "Customers", id: "LIST" }]
    }),
    getCustomer: builder.query<CustomerResponse, string>({
      query: (id) => ({
        url: `/customers/${id}`,
        method: "GET"
      }),
      providesTags: (_result, _error, id) => [{ type: "Customer", id }]
    }),
    createCustomer: builder.mutation<CustomerResponse, CreateCustomerDTO>({
      query: (body) => ({
        url: "/customers",
        method: "POST",
        data: body
      }),
      invalidatesTags: [{ type: "Customers", id: "LIST" }]
    }),
    updateCustomer: builder.mutation<CustomerResponse, { id: string; data: UpdateCustomerDTO }>({
      query: ({ id, data }) => ({
        url: `/customers/${id}`,
        method: "PATCH",
        data
      }),
      invalidatesTags: (_result, _error, { id }) => [
        { type: "Customer", id },
        { type: "Customers", id: "LIST" }
      ]
    }),
    deleteCustomer: builder.mutation<DeleteResponse, string>({
      query: (id) => ({
        url: `/customers/${id}`,
        method: "DELETE"
      }),
      invalidatesTags: [{ type: "Customers", id: "LIST" }]
    }),
    addCustomerNote: builder.mutation<AddNoteResponse, { id: string; note: AddNoteBody }>({
      query: ({ id, note }) => ({
        url: `/customers/${id}/notes`,
        method: "POST",
        data: note
      }),
      invalidatesTags: (_result, _error, { id }) => [{ type: "Customer", id }]
    })
  })
});

export const {
  useListCustomersQuery,
  useGetCustomerQuery,
  useCreateCustomerMutation,
  useUpdateCustomerMutation,
  useDeleteCustomerMutation,
  useAddCustomerNoteMutation
} = customersApi;

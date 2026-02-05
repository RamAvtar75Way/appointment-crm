import { createApi } from "@reduxjs/toolkit/query/react";
import type {
  AuthResponseDTO,
  LoginRequestDTO,
  OtpRequestDTO,
  OtpVerifyDTO,
  SignupRequestDTO,
  UserSafeDTO
} from "shared-types";
import { axiosBaseQuery } from "./baseQuery";

type SignupResponseDTO = {
  user: UserSafeDTO;
};

type RefreshResponseDTO = {
  accessToken: string;
};

type LogoutResponseDTO = {
  ok: true;
};

type OtpResponseDTO = {
  ok: true;
};

export const authApi = createApi({
  reducerPath: "authApi",
  baseQuery: axiosBaseQuery(),
  endpoints: (builder) => ({
    login: builder.mutation<AuthResponseDTO, LoginRequestDTO>({
      query: (body) => ({
        url: "/auth/login",
        method: "POST",
        data: body
      })
    }),
    signup: builder.mutation<SignupResponseDTO, SignupRequestDTO>({
      query: (body) => ({
        url: "/auth/signup",
        method: "POST",
        data: body
      })
    }),
    refresh: builder.mutation<RefreshResponseDTO, void>({
      query: () => ({
        url: "/auth/refresh",
        method: "POST"
      })
    }),
    logout: builder.mutation<LogoutResponseDTO, void>({
      query: () => ({
        url: "/auth/logout",
        method: "POST"
      })
    }),
    requestOtp: builder.mutation<OtpResponseDTO, OtpRequestDTO>({
      query: (body) => ({
        url: "/auth/otp/request",
        method: "POST",
        data: body
      })
    }),
    verifyOtp: builder.mutation<OtpResponseDTO, OtpVerifyDTO>({
      query: (body) => ({
        url: "/auth/otp/verify",
        method: "POST",
        data: body
      })
    })
  })
});

export const {
  useLoginMutation,
  useSignupMutation,
  useRefreshMutation,
  useLogoutMutation,
  useRequestOtpMutation,
  useVerifyOtpMutation
} = authApi;

import { createSlice, type PayloadAction } from "@reduxjs/toolkit";
import type { UserRole } from "shared-types";
import { parseAccessTokenRole } from "../utils/jwt";

export type AuthState = {
  accessToken: string | null;
  role: UserRole | null;
};

const initialState: AuthState = {
  accessToken: null,
  role: null
};

const authSlice = createSlice({
  name: "auth",
  initialState,
  reducers: {
    setAccessToken: (state, action: PayloadAction<string>) => {
      state.accessToken = action.payload;
      state.role = parseAccessTokenRole(action.payload);
    },
    clearAccessToken: (state) => {
      state.accessToken = null;
      state.role = null;
    }
  }
});

export const { setAccessToken, clearAccessToken } = authSlice.actions;

export const authReducer = authSlice.reducer;

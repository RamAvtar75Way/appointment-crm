import { configureStore } from "@reduxjs/toolkit";
import { setupListeners } from "@reduxjs/toolkit/query";
import { authApi } from "../api/authApi";
import { authReducer } from "./authSlice";
import { customersApi } from "../api/customersApi";
import { staffApi } from "../api/staffApi";
import { appointmentsApi } from "../api/appointmentsApi";
import { remindersApi } from "../api/remindersApi";
import { waitlistApi } from "../api/waitlistApi";
import { followupsApi } from "../api/followupsApi";
import { analyticsApi } from "../api/analyticsApi";

export const store = configureStore({
  reducer: {
    auth: authReducer,
    [authApi.reducerPath]: authApi.reducer,
    [customersApi.reducerPath]: customersApi.reducer,
    [staffApi.reducerPath]: staffApi.reducer,
    [appointmentsApi.reducerPath]: appointmentsApi.reducer,
    [remindersApi.reducerPath]: remindersApi.reducer,
    [waitlistApi.reducerPath]: waitlistApi.reducer,
    [followupsApi.reducerPath]: followupsApi.reducer,
    [analyticsApi.reducerPath]: analyticsApi.reducer
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware().concat(
      authApi.middleware,
      customersApi.middleware,
      staffApi.middleware,
      appointmentsApi.middleware,
      remindersApi.middleware,
      waitlistApi.middleware,
      followupsApi.middleware,
      analyticsApi.middleware
    )
});

setupListeners(store.dispatch);

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
export type AppStore = typeof store;

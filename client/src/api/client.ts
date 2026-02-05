import axios, { AxiosError, type InternalAxiosRequestConfig } from "axios";
import { API_BASE_URL } from "./config";
import { getStore } from "../store/storeRef";
import { clearAccessToken, setAccessToken } from "../store/authSlice";

export type ApiSuccess<T> = {
  success: true;
  data: T;
};

export type ApiErrorPayload = {
  success: false;
  error: {
    message: string;
    code?: string;
  };
};

type RefreshResponse = ApiSuccess<{ accessToken: string }>;

type RetriableConfig = InternalAxiosRequestConfig & { _retry?: boolean };

export const apiClient = axios.create({
  baseURL: API_BASE_URL,
  withCredentials: true
});

const refreshClient = axios.create({
  baseURL: API_BASE_URL,
  withCredentials: true
});

let refreshPromise: Promise<string | null> | null = null;

const getRefreshedToken = async (): Promise<string | null> => {
  if (!refreshPromise) {
    refreshPromise = refreshClient
      .post<RefreshResponse>("/auth/refresh")
      .then((response) => response.data.data.accessToken)
      .catch(() => null)
      .finally(() => {
        refreshPromise = null;
      });
  }
  return refreshPromise;
};

apiClient.interceptors.request.use((config) => {
  const store = getStore();
  const token = store.getState().auth.accessToken;
  if (token) {
    config.headers = config.headers ?? {};
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

apiClient.interceptors.response.use(
  (response) => response,
  async (error: AxiosError<ApiErrorPayload>) => {
    const status = error.response?.status;
    const config = error.config as RetriableConfig | undefined;

    if (!config || status !== 401 || config._retry || config.url?.includes("/auth/refresh")) {
      return Promise.reject(error);
    }

    config._retry = true;

    const newToken = await getRefreshedToken();
    if (!newToken) {
      const store = getStore();
      store.dispatch(clearAccessToken());
      return Promise.reject(error);
    }

    const store = getStore();
    store.dispatch(setAccessToken(newToken));
    config.headers = config.headers ?? {};
    config.headers.Authorization = `Bearer ${newToken}`;

    return apiClient.request(config);
  }
);

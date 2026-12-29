import type { AuthSession } from '@printi/shared';
import axios, { type InternalAxiosRequestConfig } from 'axios';
import { useAuthStore } from '@/stores/auth-store';

const baseURL = import.meta.env.VITE_API_URL || '';

export const api = axios.create({
  baseURL,
  timeout: 30000,
  headers: {
    'Content-Type': 'application/json',
  },
});

api.interceptors.request.use((config) => {
  const token = useAuthStore.getState().accessToken;
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  if (config.data instanceof FormData) {
    config.headers.delete('Content-Type');
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  async (error: unknown) => {
    if (!axios.isAxiosError(error)) {
      return Promise.reject(error);
    }

    const original = error.config as (InternalAxiosRequestConfig & { _retry?: boolean }) | undefined;
    const refreshToken = useAuthStore.getState().refreshToken;

    if (error.response?.status === 401 && original && !original._retry && refreshToken) {
      original._retry = true;
      try {
        const refreshed = await axios.post<{ data: AuthSession }>(`${baseURL}/api/v1/auth/refresh`, {
          refreshToken,
        });
        useAuthStore.getState().setSession(refreshed.data.data);
        original.headers.Authorization = `Bearer ${refreshed.data.data.accessToken}`;
        return api(original);
      } catch {
        useAuthStore.getState().clear();
      }
    }

    return Promise.reject(error);
  },
);

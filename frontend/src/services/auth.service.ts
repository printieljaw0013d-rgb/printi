import type {
  AuthSession,
  AuthUser,
  ForgotPasswordRequest,
  LoginRequest,
  RegisterRequest,
  ResetPasswordRequest,
} from '@printi/shared';
import { api } from '@/services/api';

export async function registerAccount(payload: RegisterRequest) {
  const response = await api.post<{ data: AuthSession }>('/api/v1/auth/register', payload);
  return response.data.data;
}

export async function loginAccount(payload: LoginRequest) {
  const response = await api.post<{ data: AuthSession }>('/api/v1/auth/login', payload);
  return response.data.data;
}

export async function refreshAccount(refreshToken: string) {
  const response = await api.post<{ data: AuthSession }>('/api/v1/auth/refresh', { refreshToken });
  return response.data.data;
}

export async function fetchMe() {
  const response = await api.get<{ data: AuthUser }>('/api/v1/auth/me');
  return response.data.data;
}

export async function logoutAccount() {
  await api.post('/api/v1/auth/logout');
}

export async function forgotPassword(payload: ForgotPasswordRequest) {
  const response = await api.post<{ data: { message: string; demoResetToken: string | null } }>(
    '/api/v1/auth/forgot-password',
    payload,
  );
  return response.data.data;
}

export async function resetPassword(payload: ResetPasswordRequest) {
  await api.post('/api/v1/auth/reset-password', payload);
}

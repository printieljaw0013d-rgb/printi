export type AppRole = 'super_admin' | 'admin' | 'employee' | 'customer';

export interface AuthUser {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  phone: string | null;
  locale: 'fr' | 'en' | 'ar';
  roles: AppRole[];
}

export interface AuthSession {
  accessToken: string;
  refreshToken: string;
  expiresIn: number;
  user: AuthUser;
}

export interface RegisterRequest {
  email: string;
  password: string;
  firstName: string;
  lastName: string;
  phone?: string | undefined;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface ForgotPasswordRequest {
  email: string;
}

export interface ResetPasswordRequest {
  token: string;
  password: string;
}

export function isStaffRole(roles: AppRole[]) {
  return roles.some((role) => role === 'super_admin' || role === 'admin' || role === 'employee');
}

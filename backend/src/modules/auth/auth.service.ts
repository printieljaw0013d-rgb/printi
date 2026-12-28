import type {
  AppRole,
  AuthSession,
  AuthUser,
  ForgotPasswordRequest,
  LoginRequest,
  RegisterRequest,
  ResetPasswordRequest,
} from '@printi/shared';
import { normalizeTunisianPhone } from '@printi/shared';
import { AppError } from '../../middlewares/error-handler.js';
import {
  createAnonClient,
  createServiceClient,
  createUserClient,
  isSupabaseConfigured,
} from '../../config/supabase.js';
import { env } from '../../config/env.js';
import {
  demoForgotPassword,
  demoLogin,
  demoRefresh,
  demoRegister,
  demoResetPassword,
  demoUserFromAccessToken,
} from './demo-auth.js';

function mapRoles(rows: Array<{ roles: { code?: string } | { code?: string }[] | null }> | null) {
  const roles = (rows ?? [])
    .flatMap((row) => (Array.isArray(row.roles) ? row.roles : row.roles ? [row.roles] : []))
    .map((role) => role.code)
    .filter((code): code is AppRole =>
      code === 'super_admin' || code === 'admin' || code === 'employee' || code === 'customer',
    );

  return roles.length ? [...new Set(roles)] : (['customer'] as AppRole[]);
}

async function loadRoles(userId: string): Promise<AppRole[]> {
  const client = createServiceClient();
  if (!client) {
    return ['customer'];
  }

  const { data, error } = await client.from('user_roles').select('roles(code)').eq('user_id', userId);
  if (error) {
    throw new AppError(503, 'AUTH_UNAVAILABLE', 'Les rôles sont temporairement indisponibles.');
  }

  return mapRoles(data);
}

async function loadProfile(userId: string, email: string): Promise<AuthUser> {
  const client = createServiceClient() ?? createAnonClient();
  const roles = await loadRoles(userId);

  if (!client) {
    return {
      id: userId,
      email,
      firstName: '',
      lastName: '',
      phone: null,
      locale: 'fr',
      roles,
    };
  }

  const { data } = await client
    .from('profiles')
    .select('first_name, last_name, phone, locale, email')
    .eq('id', userId)
    .maybeSingle();

  return {
    id: userId,
    email: data?.email ?? email,
    firstName: data?.first_name ?? '',
    lastName: data?.last_name ?? '',
    phone: data?.phone ?? null,
    locale: data?.locale === 'en' || data?.locale === 'ar' ? data.locale : 'fr',
    roles,
  };
}

function toSession(
  accessToken: string,
  refreshToken: string,
  expiresIn: number,
  user: AuthUser,
): AuthSession {
  return { accessToken, refreshToken, expiresIn, user };
}

export async function registerUser(input: RegisterRequest): Promise<AuthSession> {
  const phone = input.phone ? normalizeTunisianPhone(input.phone) : null;

  if (!isSupabaseConfigured()) {
    return demoRegister({
      email: input.email,
      password: input.password,
      firstName: input.firstName,
      lastName: input.lastName,
      phone,
    });
  }

  const client = createAnonClient();
  if (!client) {
    throw new AppError(503, 'AUTH_UNAVAILABLE', "L'authentification est temporairement indisponible.");
  }

  const { data, error } = await client.auth.signUp({
    email: input.email,
    password: input.password,
    options: {
      data: {
        first_name: input.firstName,
        last_name: input.lastName,
        phone,
      },
    },
  });

  if (error || !data.user || !data.session) {
    throw new AppError(400, 'REGISTER_FAILED', error?.message ?? "Impossible de créer le compte.");
  }

  const user = await loadProfile(data.user.id, data.user.email ?? input.email);
  return toSession(data.session.access_token, data.session.refresh_token, data.session.expires_in ?? 3600, user);
}

export async function loginUser(input: LoginRequest): Promise<AuthSession> {
  if (!isSupabaseConfigured()) {
    return demoLogin(input.email, input.password);
  }

  const client = createAnonClient();
  if (!client) {
    throw new AppError(503, 'AUTH_UNAVAILABLE', "L'authentification est temporairement indisponible.");
  }

  const { data, error } = await client.auth.signInWithPassword({
    email: input.email,
    password: input.password,
  });

  if (error || !data.user || !data.session) {
    throw new AppError(401, 'INVALID_CREDENTIALS', 'E-mail ou mot de passe incorrect.');
  }

  const user = await loadProfile(data.user.id, data.user.email ?? input.email);
  return toSession(data.session.access_token, data.session.refresh_token, data.session.expires_in ?? 3600, user);
}

export async function refreshSession(refreshToken: string): Promise<AuthSession> {
  if (!isSupabaseConfigured()) {
    return demoRefresh(refreshToken);
  }

  const client = createAnonClient();
  if (!client) {
    throw new AppError(503, 'AUTH_UNAVAILABLE', "L'authentification est temporairement indisponible.");
  }

  const { data, error } = await client.auth.refreshSession({ refresh_token: refreshToken });
  if (error || !data.user || !data.session) {
    throw new AppError(401, 'INVALID_TOKEN', 'Session expirée.');
  }

  const user = await loadProfile(data.user.id, data.user.email ?? '');
  return toSession(data.session.access_token, data.session.refresh_token, data.session.expires_in ?? 3600, user);
}

export async function getUserFromAccessToken(accessToken: string): Promise<AuthUser> {
  if (!isSupabaseConfigured()) {
    return demoUserFromAccessToken(accessToken);
  }

  const client = createUserClient(accessToken);
  if (!client) {
    throw new AppError(503, 'AUTH_UNAVAILABLE', "L'authentification est temporairement indisponible.");
  }

  const { data, error } = await client.auth.getUser(accessToken);
  if (error || !data.user) {
    throw new AppError(401, 'INVALID_TOKEN', 'Session invalide.');
  }

  return loadProfile(data.user.id, data.user.email ?? '');
}

export async function forgotPassword(input: ForgotPasswordRequest) {
  if (!isSupabaseConfigured()) {
    const result = demoForgotPassword(input.email);
    return {
      message: 'Si un compte existe, un lien de réinitialisation a été préparé.',
      demoResetToken: env.NODE_ENV === 'production' ? null : result.demoResetToken,
    };
  }

  const client = createAnonClient();
  if (!client) {
    throw new AppError(503, 'AUTH_UNAVAILABLE', "L'authentification est temporairement indisponible.");
  }

  await client.auth.resetPasswordForEmail(input.email, {
    redirectTo: `${env.FRONTEND_URL}/reinitialisation`,
  });

  return {
    message: 'Si un compte existe, un e-mail de réinitialisation a été envoyé.',
    demoResetToken: null,
  };
}

export async function resetPassword(input: ResetPasswordRequest) {
  if (!isSupabaseConfigured()) {
    demoResetPassword(input.token, input.password);
    return;
  }

  const client = createUserClient(input.token);
  if (!client) {
    throw new AppError(503, 'AUTH_UNAVAILABLE', "L'authentification est temporairement indisponible.");
  }

  const { error } = await client.auth.updateUser({ password: input.password });
  if (error) {
    throw new AppError(400, 'RESET_FAILED', 'Impossible de réinitialiser le mot de passe.');
  }
}

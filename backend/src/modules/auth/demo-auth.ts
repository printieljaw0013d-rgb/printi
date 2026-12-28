import { createHmac, randomUUID, scryptSync, timingSafeEqual } from 'node:crypto';
import type { AuthSession, AuthUser } from '@printi/shared';
import { AppError } from '../../middlewares/error-handler.js';

interface DemoAccount extends AuthUser {
  passwordHash: string;
}

interface TokenPayload {
  sub: string;
  typ: 'access' | 'refresh' | 'reset';
  exp: number;
}

const ACCESS_TTL_SECONDS = 15 * 60;
const REFRESH_TTL_SECONDS = 7 * 24 * 60 * 60;
const RESET_TTL_SECONDS = 60 * 60;
const DEMO_SECRET = process.env.AUTH_DEMO_SECRET || 'printi-demo-auth-secret';

const accounts = new Map<string, DemoAccount>();

function hashPassword(password: string) {
  const salt = randomUUID();
  const hash = scryptSync(password, salt, 32).toString('hex');
  return `${salt}:${hash}`;
}

function verifyPassword(password: string, stored: string) {
  const [salt, hash] = stored.split(':');
  if (!salt || !hash) return false;
  const next = scryptSync(password, salt, 32);
  const current = Buffer.from(hash, 'hex');
  return current.length === next.length && timingSafeEqual(current, next);
}

function signToken(payload: TokenPayload) {
  const body = Buffer.from(JSON.stringify(payload)).toString('base64url');
  const signature = createHmac('sha256', DEMO_SECRET).update(body).digest('base64url');
  return `${body}.${signature}`;
}

function readToken(token: string, expected: TokenPayload['typ']): TokenPayload {
  const [body, signature] = token.split('.');
  if (!body || !signature) {
    throw new AppError(401, 'INVALID_TOKEN', 'Session invalide.');
  }

  const expectedSignature = createHmac('sha256', DEMO_SECRET).update(body).digest('base64url');
  const left = Buffer.from(signature);
  const right = Buffer.from(expectedSignature);
  if (left.length !== right.length || !timingSafeEqual(left, right)) {
    throw new AppError(401, 'INVALID_TOKEN', 'Session invalide.');
  }

  const payload = JSON.parse(Buffer.from(body, 'base64url').toString('utf8')) as TokenPayload;
  if (payload.typ !== expected || payload.exp < Date.now()) {
    throw new AppError(401, 'INVALID_TOKEN', 'Session expirée.');
  }

  return payload;
}

function toUser(account: DemoAccount): AuthUser {
  return {
    id: account.id,
    email: account.email,
    firstName: account.firstName,
    lastName: account.lastName,
    phone: account.phone,
    locale: account.locale,
    roles: account.roles,
  };
}

function createSession(account: DemoAccount): AuthSession {
  return {
    accessToken: signToken({
      sub: account.id,
      typ: 'access',
      exp: Date.now() + ACCESS_TTL_SECONDS * 1000,
    }),
    refreshToken: signToken({
      sub: account.id,
      typ: 'refresh',
      exp: Date.now() + REFRESH_TTL_SECONDS * 1000,
    }),
    expiresIn: ACCESS_TTL_SECONDS,
    user: toUser(account),
  };
}

function seedDemoAccounts() {
  if (accounts.size > 0) return;

  const seeds: Array<Omit<DemoAccount, 'passwordHash'> & { password: string }> = [
    {
      id: 'demo-customer',
      email: 'client@printi.tn',
      firstName: 'Amira',
      lastName: 'Ben Salah',
      phone: '+21620123456',
      locale: 'fr',
      roles: ['customer'],
      password: 'Client123!',
    },
    {
      id: 'demo-admin',
      email: 'admin@printi.tn',
      firstName: 'Printi',
      lastName: 'Admin',
      phone: '+21622111222',
      locale: 'fr',
      roles: ['admin'],
      password: 'Admin123!',
    },
  ];

  for (const seed of seeds) {
    accounts.set(seed.email, {
      ...seed,
      passwordHash: hashPassword(seed.password),
    });
  }
}

seedDemoAccounts();

export function listDemoUsers() {
  return [...accounts.values()].map((account) => ({
    id: account.id,
    email: account.email,
    firstName: account.firstName,
    lastName: account.lastName,
    phone: account.phone,
    roles: account.roles,
  }));
}

export function updateDemoUserRoles(id: string, roles: AuthUser['roles']) {
  const account = [...accounts.values()].find((item) => item.id === id);
  if (!account) {
    return null;
  }
  account.roles = roles;
  return listDemoUsers().find((item) => item.id === id) ?? null;
}

export function demoRegister(input: {
  email: string;
  password: string;
  firstName: string;
  lastName: string;
  phone: string | null;
}): AuthSession {
  const email = input.email.toLowerCase();
  if ([...accounts.values()].some((account) => account.email === email)) {
    throw new AppError(409, 'EMAIL_TAKEN', 'Un compte existe déjà avec cet e-mail.');
  }

  const account: DemoAccount = {
    id: randomUUID(),
    email,
    firstName: input.firstName,
    lastName: input.lastName,
    phone: input.phone,
    locale: 'fr',
    roles: ['customer'],
    passwordHash: hashPassword(input.password),
  };
  accounts.set(email, account);
  return createSession(account);
}

export function demoLogin(email: string, password: string): AuthSession {
  const account = [...accounts.values()].find((item) => item.email === email.toLowerCase());
  if (!account || !verifyPassword(password, account.passwordHash)) {
    throw new AppError(401, 'INVALID_CREDENTIALS', 'E-mail ou mot de passe incorrect.');
  }
  return createSession(account);
}

export function demoRefresh(refreshToken: string): AuthSession {
  const payload = readToken(refreshToken, 'refresh');
  const account = [...accounts.values()].find((item) => item.id === payload.sub);
  if (!account) {
    throw new AppError(401, 'INVALID_TOKEN', 'Session invalide.');
  }
  return createSession(account);
}

export function demoUserFromAccessToken(accessToken: string): AuthUser {
  const payload = readToken(accessToken, 'access');
  const account = [...accounts.values()].find((item) => item.id === payload.sub);
  if (!account) {
    throw new AppError(401, 'INVALID_TOKEN', 'Session invalide.');
  }
  return toUser(account);
}

export function demoForgotPassword(email: string) {
  const account = [...accounts.values()].find((item) => item.email === email.toLowerCase());
  if (!account) {
    return { demoResetToken: null as string | null };
  }

  return {
    demoResetToken: signToken({
      sub: account.id,
      typ: 'reset',
      exp: Date.now() + RESET_TTL_SECONDS * 1000,
    }),
  };
}

export function demoUpdateProfile(
  userId: string,
  input: { firstName: string; lastName: string; phone: string | null; locale?: AuthUser['locale'] | undefined },
): AuthUser {
  const account = [...accounts.values()].find((item) => item.id === userId);
  if (!account) {
    throw new AppError(404, 'USER_NOT_FOUND', 'Compte introuvable.');
  }
  account.firstName = input.firstName;
  account.lastName = input.lastName;
  account.phone = input.phone;
  if (input.locale) {
    account.locale = input.locale;
  }
  return toUser(account);
}

export function demoResetPassword(token: string, password: string) {
  const payload = readToken(token, 'reset');
  const account = [...accounts.values()].find((item) => item.id === payload.sub);
  if (!account) {
    throw new AppError(400, 'INVALID_TOKEN', 'Lien de réinitialisation invalide.');
  }
  account.passwordHash = hashPassword(password);
}


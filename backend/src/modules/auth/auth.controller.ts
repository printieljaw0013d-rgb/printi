import type { Response } from 'express';
import { ZodError } from 'zod';
import { AppError } from '../../middlewares/error-handler.js';
import type { AuthenticatedRequest } from '../../middlewares/auth.js';
import {
  forgotPasswordSchema,
  loginSchema,
  refreshSchema,
  registerSchema,
  resetPasswordSchema,
} from './auth.schema.js';
import {
  forgotPassword,
  loginUser,
  refreshSession,
  registerUser,
  resetPassword,
} from './auth.service.js';

function parseBody<T>(schema: { parse: (value: unknown) => T }, body: unknown): T {
  try {
    return schema.parse(body);
  } catch (error) {
    if (error instanceof ZodError) {
      throw new AppError(400, 'INVALID_AUTH', 'Données de compte invalides.', error.flatten());
    }
    throw error;
  }
}

export async function registerController(req: AuthenticatedRequest, res: Response) {
  const input = parseBody(registerSchema, req.body);
  res.status(201).json({ data: await registerUser(input) });
}

export async function loginController(req: AuthenticatedRequest, res: Response) {
  const input = parseBody(loginSchema, req.body);
  res.status(200).json({ data: await loginUser(input) });
}

export async function refreshController(req: AuthenticatedRequest, res: Response) {
  const input = parseBody(refreshSchema, req.body);
  res.status(200).json({ data: await refreshSession(input.refreshToken) });
}

export async function meController(req: AuthenticatedRequest, res: Response) {
  res.status(200).json({ data: req.authUser });
}

export async function logoutController(_req: AuthenticatedRequest, res: Response) {
  res.status(200).json({ data: { ok: true } });
}

export async function forgotPasswordController(req: AuthenticatedRequest, res: Response) {
  const input = parseBody(forgotPasswordSchema, req.body);
  res.status(200).json({ data: await forgotPassword(input) });
}

export async function resetPasswordController(req: AuthenticatedRequest, res: Response) {
  const input = parseBody(resetPasswordSchema, req.body);
  await resetPassword(input);
  res.status(200).json({ data: { ok: true } });
}

export async function staffCheckController(req: AuthenticatedRequest, res: Response) {
  res.status(200).json({ data: { ok: true, roles: req.authUser?.roles ?? [] } });
}

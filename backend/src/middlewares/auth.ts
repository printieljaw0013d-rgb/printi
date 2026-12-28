import type { NextFunction, Request, Response } from 'express';
import type { AppRole, AuthUser } from '@printi/shared';
import { isStaffRole } from '@printi/shared';
import { AppError } from './error-handler.js';
import { getUserFromAccessToken } from '../modules/auth/auth.service.js';

export interface AuthenticatedRequest extends Request {
  authUser?: AuthUser;
}

function readBearer(req: Request) {
  const header = req.headers.authorization;
  if (!header?.startsWith('Bearer ')) {
    return null;
  }
  return header.slice(7).trim();
}

export async function optionalAuth(req: AuthenticatedRequest, _res: Response, next: NextFunction) {
  try {
    const token = readBearer(req);
    if (token) {
      req.authUser = await getUserFromAccessToken(token);
    }
    next();
  } catch (error) {
    next(error);
  }
}

export async function requireAuth(req: AuthenticatedRequest, _res: Response, next: NextFunction) {
  try {
    const token = readBearer(req);
    if (!token) {
      throw new AppError(401, 'UNAUTHENTICATED', 'Connexion requise.');
    }
    req.authUser = await getUserFromAccessToken(token);
    next();
  } catch (error) {
    next(error);
  }
}

export function requireRoles(...roles: AppRole[]) {
  return (req: AuthenticatedRequest, _res: Response, next: NextFunction) => {
    if (!req.authUser) {
      next(new AppError(401, 'UNAUTHENTICATED', 'Connexion requise.'));
      return;
    }

    if (!req.authUser.roles.some((role) => roles.includes(role))) {
      next(new AppError(403, 'FORBIDDEN', 'Accès refusé.'));
      return;
    }

    next();
  };
}

export function requireStaff(req: AuthenticatedRequest, res: Response, next: NextFunction) {
  requireRoles('super_admin', 'admin', 'employee')(req, res, next);
}

export function userIsStaff(user: AuthUser) {
  return isStaffRole(user.roles);
}

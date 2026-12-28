import { Router } from 'express';
import { requireAuth, requireStaff } from '../../middlewares/auth.js';
import {
  forgotPasswordController,
  loginController,
  logoutController,
  meController,
  refreshController,
  registerController,
  resetPasswordController,
  staffCheckController,
} from './auth.controller.js';

export const authRouter = Router();

authRouter.post('/auth/register', registerController);
authRouter.post('/auth/login', loginController);
authRouter.post('/auth/refresh', refreshController);
authRouter.post('/auth/forgot-password', forgotPasswordController);
authRouter.post('/auth/reset-password', resetPasswordController);
authRouter.post('/auth/logout', requireAuth, logoutController);
authRouter.get('/auth/me', requireAuth, meController);
authRouter.get('/auth/staff-check', requireAuth, requireStaff, staffCheckController);

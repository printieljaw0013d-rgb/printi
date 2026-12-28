import path from 'node:path';
import { fileURLToPath } from 'node:url';
import express from 'express';
import swaggerUi from 'swagger-ui-express';
import { env } from './config/env.js';
import { swaggerSpec } from './config/swagger.js';
import { errorHandler, notFoundHandler } from './middlewares/error-handler.js';
import { applySecurity } from './middlewares/security.js';
import { adminRouter } from './modules/admin/admin.routes.js';
import { accountRouter } from './modules/account/account.routes.js';
import { authRouter } from './modules/auth/auth.routes.js';
import { catalogRouter } from './modules/catalog/catalog.routes.js';
import { commerceRouter } from './modules/commerce/commerce.routes.js';
import { healthRouter } from './modules/health/health.routes.js';
import { quotesRouter } from './modules/quotes/quotes.routes.js';
import { publicServicesRouter } from './modules/services/public.routes.js';

export function createApp() {
  const app = express();

  applySecurity(app);
  app.use('/uploads', express.static(path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../uploads')));
  app.use(express.json({ limit: '1mb' }));
  app.use(express.urlencoded({ extended: true }));

  app.use('/health', healthRouter);
  app.use(`${env.API_PREFIX}/health`, healthRouter);
  app.use(env.API_PREFIX, catalogRouter);
  app.use(env.API_PREFIX, authRouter);
  app.use(env.API_PREFIX, commerceRouter);
  app.use(env.API_PREFIX, accountRouter);
  app.use(env.API_PREFIX, quotesRouter);
  app.use(env.API_PREFIX, publicServicesRouter);
  app.use(env.API_PREFIX, adminRouter);
  app.use('/api/docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec));

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}

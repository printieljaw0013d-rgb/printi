import { Router } from 'express';
import { healthController } from './health.controller.js';

export const healthRouter = Router();

/**
 * @openapi
 * /health:
 *   get:
 *     summary: Vérifie que l'API est opérationnelle
 *     tags: [Health]
 *     responses:
 *       200:
 *         description: Service disponible
 */
healthRouter.get('/', healthController);

import { Router } from 'express';
import { healthController, liveHealthController } from './health.controller.js';

export const healthRouter = Router();

/**
 * @openapi
 * /health/live:
 *   get:
 *     summary: Vérifie que le processus API répond, sans interroger la base
 *     tags: [Health]
 *     responses:
 *       200:
 *         description: Processus disponible
 */
healthRouter.get('/live', liveHealthController);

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

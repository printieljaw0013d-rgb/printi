import { createApp } from './app.js';
import { env } from './config/env.js';
import { logger } from './utils/logger.js';

const app = createApp();

app.listen(env.PORT, '0.0.0.0', () => {
  logger.info(`API Printi_el_Jaw démarrée sur http://localhost:${env.PORT}`);
  logger.info(`Documentation Swagger : http://localhost:${env.PORT}/api/docs`);
});

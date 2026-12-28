import { Router } from 'express';
import type { Request, Response } from 'express';
import { getPublicContent, resolvePublicNfcLink } from '../admin/admin-services.service.js';

export const publicServicesRouter = Router();

publicServicesRouter.get('/content', async (_req: Request, res: Response) => {
  res.status(200).json({ data: await getPublicContent() });
});

publicServicesRouter.get('/n/:code', async (req: Request, res: Response) => {
  res.status(200).json({ data: await resolvePublicNfcLink(String(req.params.code)) });
});

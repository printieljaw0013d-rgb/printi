import type { Request, Response } from 'express';
import { getHealth } from './health.service.js';

export async function healthController(_req: Request, res: Response) {
  res.status(200).json(await getHealth());
}

export function liveHealthController(_req: Request, res: Response) {
  res.status(200).json({ status: 'ok' });
}

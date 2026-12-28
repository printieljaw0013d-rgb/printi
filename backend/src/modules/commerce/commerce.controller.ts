import type { Response } from 'express';
import { ZodError } from 'zod';
import { AppError } from '../../middlewares/error-handler.js';
import type { AuthenticatedRequest } from '../../middlewares/auth.js';
import { cartQuoteSchema, cartSyncSchema, placeOrderSchema } from './commerce.schema.js';
import {
  getOrderByReference,
  getShippingZones,
  getUserCart,
  mergeUserCart,
  placeOrder,
  quoteCart,
  saveUserCart,
} from './commerce.service.js';

function parseBody<T>(schema: { parse: (value: unknown) => T }, body: unknown): T {
  try {
    return schema.parse(body);
  } catch (error) {
    if (error instanceof ZodError) {
      throw new AppError(400, 'INVALID_CHECKOUT', 'Données de commande invalides.', error.flatten());
    }
    throw error;
  }
}

export async function shippingZonesController(_req: AuthenticatedRequest, res: Response) {
  res.status(200).json({ data: await getShippingZones() });
}

export async function quoteCartController(req: AuthenticatedRequest, res: Response) {
  const input = parseBody(cartQuoteSchema, req.body);
  res.status(200).json({ data: await quoteCart(input) });
}

export async function getCartController(req: AuthenticatedRequest, res: Response) {
  res.status(200).json({ data: await getUserCart(req.authUser!.id) });
}

export async function saveCartController(req: AuthenticatedRequest, res: Response) {
  const input = parseBody(cartSyncSchema, req.body);
  res.status(200).json({ data: await saveUserCart(req.authUser!.id, input.items) });
}

export async function mergeCartController(req: AuthenticatedRequest, res: Response) {
  const input = parseBody(cartSyncSchema, req.body);
  res.status(200).json({ data: await mergeUserCart(req.authUser!.id, input.items) });
}

export async function placeOrderController(req: AuthenticatedRequest, res: Response) {
  const input = parseBody(placeOrderSchema, req.body);
  res.status(201).json({ data: await placeOrder(input, req.authUser?.id) });
}

export async function orderByReferenceController(req: AuthenticatedRequest, res: Response) {
  res.status(200).json({ data: await getOrderByReference(String(req.params.reference ?? '')) });
}

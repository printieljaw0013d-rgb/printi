import type { Response } from 'express';
import { ZodError } from 'zod';
import { AppError } from '../../middlewares/error-handler.js';
import type { AuthenticatedRequest } from '../../middlewares/auth.js';
import {
  addressSchema,
  favoriteMergeSchema,
  favoriteSchema,
  reviewSchema,
  updateProfileSchema,
} from './account.schema.js';
import {
  addFavorite,
  createAddress,
  createReview,
  deleteAddress,
  getCustomerOrder,
  listAddresses,
  listCustomerOrders,
  listFavorites,
  listReviews,
  mergeFavorites,
  removeFavorite,
  updateAddress,
  updateProfile,
} from './account.service.js';

function parseBody<T>(schema: { parse: (value: unknown) => T }, body: unknown): T {
  try {
    return schema.parse(body);
  } catch (error) {
    if (error instanceof ZodError) {
      throw new AppError(400, 'INVALID_ACCOUNT', 'Données de compte invalides.', error.flatten());
    }
    throw error;
  }
}

export async function updateProfileController(req: AuthenticatedRequest, res: Response) {
  const input = parseBody(updateProfileSchema, req.body);
  res.status(200).json({ data: await updateProfile(req.authUser!, input) });
}

export async function listAddressesController(req: AuthenticatedRequest, res: Response) {
  res.status(200).json({ data: await listAddresses(req.authUser!.id) });
}

export async function createAddressController(req: AuthenticatedRequest, res: Response) {
  const input = parseBody(addressSchema, req.body);
  res.status(201).json({ data: await createAddress(req.authUser!.id, input) });
}

export async function updateAddressController(req: AuthenticatedRequest, res: Response) {
  const input = parseBody(addressSchema, req.body);
  res.status(200).json({ data: await updateAddress(req.authUser!.id, String(req.params.id ?? ''), input) });
}

export async function deleteAddressController(req: AuthenticatedRequest, res: Response) {
  await deleteAddress(req.authUser!.id, String(req.params.id ?? ''));
  res.status(200).json({ data: { ok: true } });
}

export async function listOrdersController(req: AuthenticatedRequest, res: Response) {
  res.status(200).json({ data: await listCustomerOrders(req.authUser!.id) });
}

export async function getOrderController(req: AuthenticatedRequest, res: Response) {
  res.status(200).json({ data: await getCustomerOrder(req.authUser!.id, String(req.params.reference ?? '')) });
}

export async function listFavoritesController(req: AuthenticatedRequest, res: Response) {
  res.status(200).json({ data: await listFavorites(req.authUser!.id) });
}

export async function mergeFavoritesController(req: AuthenticatedRequest, res: Response) {
  const input = parseBody(favoriteMergeSchema, req.body);
  res.status(200).json({ data: await mergeFavorites(req.authUser!.id, input.productIds) });
}

export async function addFavoriteController(req: AuthenticatedRequest, res: Response) {
  const input = parseBody(favoriteSchema, req.body);
  res.status(200).json({ data: await addFavorite(req.authUser!.id, input.productId) });
}

export async function removeFavoriteController(req: AuthenticatedRequest, res: Response) {
  res.status(200).json({ data: await removeFavorite(req.authUser!.id, String(req.params.productId ?? '')) });
}

export async function listReviewsController(req: AuthenticatedRequest, res: Response) {
  res.status(200).json({ data: await listReviews(req.authUser!.id) });
}

export async function createReviewController(req: AuthenticatedRequest, res: Response) {
  const input = parseBody(reviewSchema, req.body);
  res.status(201).json({ data: await createReview(req.authUser!.id, input) });
}

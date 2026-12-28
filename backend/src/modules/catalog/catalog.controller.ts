import type { Request, Response } from 'express';
import { ZodError } from 'zod';
import { AppError } from '../../middlewares/error-handler.js';
import { parseCatalogQuery } from './catalog.query.js';
import { quoteRequestSchema } from './catalog.quote.js';
import {
  getProductBySlug,
  listCategories,
  listColors,
  listProducts,
  quoteProductBySlug,
} from './catalog.service.js';

function handleCatalogError(error: unknown): never {
  if (error instanceof ZodError) {
    throw new AppError(400, 'INVALID_QUERY', 'Paramètres de catalogue invalides.', error.flatten());
  }
  throw error;
}

export async function categoriesController(_req: Request, res: Response) {
  res.status(200).json({ data: await listCategories() });
}

export async function colorsController(_req: Request, res: Response) {
  res.status(200).json({ data: await listColors() });
}

export async function productsController(req: Request, res: Response) {
  try {
    const query = parseCatalogQuery(req.query);
    res.status(200).json({ data: await listProducts(query) });
  } catch (error) {
    handleCatalogError(error);
  }
}

export async function productBySlugController(req: Request, res: Response) {
  const slug = String(req.params.slug ?? '');
  res.status(200).json({ data: await getProductBySlug(slug) });
}

export async function quoteProductController(req: Request, res: Response) {
  try {
    const slug = String(req.params.slug ?? '');
    const input = quoteRequestSchema.parse(req.body);
    res.status(200).json({ data: await quoteProductBySlug(slug, input) });
  } catch (error) {
    if (error instanceof ZodError) {
      throw new AppError(400, 'INVALID_QUOTE', 'Demande de prix invalide.', error.flatten());
    }
    throw error;
  }
}

import { Router } from 'express';
import multer from 'multer';
import { AppError } from '../../middlewares/error-handler.js';
import {
  categoriesController,
  colorsController,
  productBySlugController,
  productsController,
  quoteProductController,
} from './catalog.controller.js';
import { storeCustomizationFile } from './customization-files.js';

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024, files: 1 },
});

export const catalogRouter = Router();

catalogRouter.get('/categories', categoriesController);
catalogRouter.get('/colors', colorsController);
catalogRouter.get('/products', productsController);
catalogRouter.post('/products/:slug/quote', quoteProductController);
catalogRouter.post('/customization-files', upload.single('file'), (req, res) => {
  if (!req.file) {
    throw new AppError(400, 'FILE_REQUIRED', 'Importez une photo de référence.');
  }
  res.status(201).json({ data: storeCustomizationFile(req.file) });
});
catalogRouter.get('/products/:slug', productBySlugController);

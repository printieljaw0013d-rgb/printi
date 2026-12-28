import { Router } from 'express';
import { optionalAuth, requireAuth } from '../../middlewares/auth.js';
import {
  getCartController,
  mergeCartController,
  orderByReferenceController,
  placeOrderController,
  quoteCartController,
  saveCartController,
  shippingZonesController,
} from './commerce.controller.js';

export const commerceRouter = Router();

commerceRouter.get('/shipping-zones', shippingZonesController);
commerceRouter.post('/cart/quote', quoteCartController);
commerceRouter.get('/cart', requireAuth, getCartController);
commerceRouter.put('/cart', requireAuth, saveCartController);
commerceRouter.post('/cart/merge', requireAuth, mergeCartController);
commerceRouter.post('/orders', optionalAuth, placeOrderController);
commerceRouter.get('/orders/:reference', orderByReferenceController);

import { Router } from 'express';
import { requireAuth } from '../../middlewares/auth.js';
import {
  addFavoriteController,
  createAddressController,
  createReviewController,
  deleteAddressController,
  getOrderController,
  listAddressesController,
  listFavoritesController,
  listOrdersController,
  listReviewsController,
  mergeFavoritesController,
  removeFavoriteController,
  updateAddressController,
  updateProfileController,
} from './account.controller.js';

export const accountRouter = Router();

accountRouter.use('/account', requireAuth);
accountRouter.patch('/account/profile', updateProfileController);
accountRouter.get('/account/addresses', listAddressesController);
accountRouter.post('/account/addresses', createAddressController);
accountRouter.patch('/account/addresses/:id', updateAddressController);
accountRouter.delete('/account/addresses/:id', deleteAddressController);
accountRouter.get('/account/orders', listOrdersController);
accountRouter.get('/account/orders/:reference', getOrderController);
accountRouter.get('/account/favorites', listFavoritesController);
accountRouter.post('/account/favorites', addFavoriteController);
accountRouter.post('/account/favorites/merge', mergeFavoritesController);
accountRouter.delete('/account/favorites/:productId', removeFavoriteController);
accountRouter.get('/account/reviews', listReviewsController);
accountRouter.post('/account/reviews', createReviewController);

import { Router } from 'express';
import type { DashboardRange } from '@printi/shared';
import multer from 'multer';
import { ZodError } from 'zod';
import { requireAuth, requireRoles, requireStaff } from '../../middlewares/auth.js';
import type { AuthenticatedRequest } from '../../middlewares/auth.js';
import type { Request, Response } from 'express';
import { AppError } from '../../middlewares/error-handler.js';
import { MAX_UPLOAD_BYTES } from '../../config/uploads.js';
import { safeContentDisposition } from '../quotes/quote-files.js';
import { getAdminDashboard } from './dashboard.service.js';
import {
  adminCategorySchema,
  adminListQuerySchema,
  adminProductSchema,
  adminStockSchema,
} from './admin-catalog.schema.js';
import {
  archiveAdminCategory,
  archiveAdminProduct,
  createAdminCategory,
  createAdminProduct,
  deleteAdminProductImage,
  getAdminProduct,
  listAdminCategories,
  listAdminProducts,
  listAdminStocks,
  updateAdminCategory,
  updateAdminProduct,
  updateAdminStock,
  uploadAdminCategoryImage,
  uploadAdminProductImage,
} from './admin-catalog.service.js';
import {
  adminCouponSchema,
  adminCustomerQuerySchema,
  adminOrderListQuerySchema,
  adminOrderNotesSchema,
  adminOrderStatusSchema,
  adminShippingSchema,
} from './admin-commerce.schema.js';
import {
  buildAdminOrderPdf,
  createAdminCoupon,
  deleteAdminCoupon,
  deleteAdminOrder,
  exportAdminCustomersCsv,
  getAdminCustomer,
  getAdminOrder,
  listAdminCoupons,
  listAdminCustomers,
  listAdminOrders,
  listAdminShippingZones,
  updateAdminCoupon,
  updateAdminOrderNotes,
  updateAdminOrderPayment,
  updateAdminOrderStatus,
  updateAdminShippingZone,
} from './admin-commerce.service.js';
import {
  adminBannerSchema,
  adminFaqSchema,
  adminNfcJobSchema,
  adminNfcLinkSchema,
  adminQuoteUpdateSchema,
  adminReviewStatusSchema,
  adminSettingsSchema,
  adminUserRolesSchema,
} from './admin-services.schema.js';
import {
  buildAdminQuotePdf,
  convertAdminQuote,
  createAdminNfcLink,
  getAdminQuote,
  getAdminQuoteFile,
  getAdminSettings,
  listAdminBanners,
  listAdminFaqs,
  listAdminNfcJobs,
  listAdminNfcLinks,
  listAdminNotifications,
  listAdminQuotes,
  listAdminReviews,
  listAdminUsers,
  markAdminNotificationRead,
  saveAdminBanner,
  saveAdminFaq,
  updateAdminNfcJob,
  updateAdminNfcLink,
  deleteAdminQuote,
  updateAdminQuote,
  updateAdminReview,
  updateAdminSettings,
  updateAdminUserRoles,
} from './admin-services.service.js';

const RANGES: DashboardRange[] = ['today', '7d', '30d', 'year', 'custom'];
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: MAX_UPLOAD_BYTES, files: 1 },
});

export const adminRouter = Router();

function parseBody<T>(schema: { parse: (value: unknown) => T }, body: unknown) {
  try {
    return schema.parse(body);
  } catch (error) {
    if (error instanceof ZodError) {
      throw new AppError(400, 'INVALID_PAYLOAD', 'Données invalides.', error.flatten());
    }
    throw error;
  }
}

adminRouter.get('/admin/dashboard', requireAuth, requireStaff, async (req: AuthenticatedRequest, res: Response) => {
  const range = RANGES.includes(req.query.range as DashboardRange) ? (req.query.range as DashboardRange) : '30d';
  const from = typeof req.query.from === 'string' ? req.query.from : undefined;
  const to = typeof req.query.to === 'string' ? req.query.to : undefined;
  res.status(200).json({ data: await getAdminDashboard(range, from, to) });
});

adminRouter.get('/admin/categories', requireAuth, requireStaff, async (_req: Request, res: Response) => {
  res.status(200).json({ data: await listAdminCategories() });
});

adminRouter.post('/admin/categories', requireAuth, requireStaff, async (req: Request, res: Response) => {
  res.status(201).json({ data: await createAdminCategory(parseBody(adminCategorySchema, req.body)) });
});

adminRouter.patch('/admin/categories/:id', requireAuth, requireStaff, async (req: Request, res: Response) => {
  res.status(200).json({ data: await updateAdminCategory(String(req.params.id), parseBody(adminCategorySchema, req.body)) });
});

adminRouter.delete('/admin/categories/:id', requireAuth, requireStaff, async (req: Request, res: Response) => {
  res.status(200).json({ data: await archiveAdminCategory(String(req.params.id)) });
});

adminRouter.post(
  '/admin/categories/:id/image',
  requireAuth,
  requireStaff,
  upload.single('file'),
  async (req: Request, res: Response) => {
    if (!req.file) {
      throw new AppError(400, 'FILE_REQUIRED', 'Importez une image.');
    }
    res.status(200).json({
      data: await uploadAdminCategoryImage(String(req.params.id), req.file),
    });
  },
);

adminRouter.get('/admin/products', requireAuth, requireStaff, async (req: Request, res: Response) => {
  res.status(200).json({ data: await listAdminProducts(parseBody(adminListQuerySchema, req.query)) });
});

adminRouter.post('/admin/products', requireAuth, requireStaff, async (req: Request, res: Response) => {
  res.status(201).json({ data: await createAdminProduct(parseBody(adminProductSchema, req.body)) });
});

adminRouter.get('/admin/products/:id', requireAuth, requireStaff, async (req: Request, res: Response) => {
  res.status(200).json({ data: await getAdminProduct(String(req.params.id)) });
});

adminRouter.patch('/admin/products/:id', requireAuth, requireStaff, async (req: Request, res: Response) => {
  res.status(200).json({ data: await updateAdminProduct(String(req.params.id), parseBody(adminProductSchema, req.body)) });
});

adminRouter.delete('/admin/products/:id', requireAuth, requireStaff, async (req: Request, res: Response) => {
  res.status(200).json({ data: await archiveAdminProduct(String(req.params.id)) });
});

adminRouter.post(
  '/admin/products/:id/images',
  requireAuth,
  requireStaff,
  upload.single('file'),
  async (req: Request, res: Response) => {
    if (!req.file) {
      throw new AppError(400, 'FILE_REQUIRED', 'Importez une image.');
    }
    res.status(200).json({ data: await uploadAdminProductImage(String(req.params.id), req.file) });
  },
);

adminRouter.delete('/admin/products/:id/images/:imageId', requireAuth, requireStaff, async (req: Request, res: Response) => {
  res.status(200).json({
    data: await deleteAdminProductImage(String(req.params.id), String(req.params.imageId)),
  });
});

adminRouter.get('/admin/stocks', requireAuth, requireStaff, async (_req: Request, res: Response) => {
  res.status(200).json({ data: await listAdminStocks() });
});

adminRouter.patch('/admin/stocks/:id', requireAuth, requireStaff, async (req: Request, res: Response) => {
  const input = parseBody(adminStockSchema, req.body);
  res.status(200).json({ data: await updateAdminStock(String(req.params.id), input.stockQuantity) });
});

adminRouter.get('/admin/orders', requireAuth, requireStaff, async (req: Request, res: Response) => {
  res.status(200).json({ data: await listAdminOrders(parseBody(adminOrderListQuerySchema, req.query)) });
});

adminRouter.get('/admin/orders/:reference', requireAuth, requireStaff, async (req: Request, res: Response) => {
  res.status(200).json({ data: await getAdminOrder(String(req.params.reference)) });
});

adminRouter.delete('/admin/orders/:reference', requireAuth, requireStaff, async (req: Request, res: Response) => {
  await deleteAdminOrder(String(req.params.reference));
  res.status(200).json({ data: { deleted: true } });
});

adminRouter.patch('/admin/orders/:reference/status', requireAuth, requireStaff, async (req: AuthenticatedRequest, res: Response) => {
  const input = parseBody(adminOrderStatusSchema, req.body);
  res.status(200).json({
    data: await updateAdminOrderStatus(String(req.params.reference), input.status, input.note, req.authUser?.id),
  });
});

adminRouter.patch('/admin/orders/:reference/payment', requireAuth, requireStaff, async (req: Request, res: Response) => {
  const paymentStatus = req.body?.paymentStatus;
  if (paymentStatus !== 'paid' && paymentStatus !== 'refunded' && paymentStatus !== 'unpaid') {
    throw new AppError(400, 'INVALID_PAYLOAD', 'Statut de paiement invalide.');
  }
  res.status(200).json({ data: await updateAdminOrderPayment(String(req.params.reference), paymentStatus) });
});

adminRouter.patch('/admin/orders/:reference/notes', requireAuth, requireStaff, async (req: Request, res: Response) => {
  const input = parseBody(adminOrderNotesSchema, req.body);
  res.status(200).json({ data: await updateAdminOrderNotes(String(req.params.reference), input.internalNotes) });
});

adminRouter.get('/admin/orders/:reference/pdf', requireAuth, requireStaff, async (req: Request, res: Response) => {
  const kind = req.query.kind === 'delivery' ? 'delivery' : 'order';
  const pdf = await buildAdminOrderPdf(String(req.params.reference), kind);
  res.setHeader('Content-Type', 'application/pdf');
  res.setHeader('Content-Disposition', `attachment; filename="${req.params.reference}-${kind}.pdf"`);
  res.status(200).send(pdf);
});

adminRouter.get('/admin/customers', requireAuth, requireStaff, async (req: Request, res: Response) => {
  const query = parseBody(adminCustomerQuerySchema, req.query);
  res.status(200).json({ data: await listAdminCustomers(query.q) });
});

adminRouter.get('/admin/customers/export', requireAuth, requireStaff, async (_req: Request, res: Response) => {
  const csv = await exportAdminCustomersCsv();
  res.setHeader('Content-Type', 'text/csv; charset=utf-8');
  res.setHeader('Content-Disposition', 'attachment; filename="clients.csv"');
  res.status(200).send(csv);
});

adminRouter.get('/admin/customers/:id', requireAuth, requireStaff, async (req: Request, res: Response) => {
  res.status(200).json({ data: await getAdminCustomer(decodeURIComponent(String(req.params.id))) });
});

adminRouter.get('/admin/promotions', requireAuth, requireStaff, async (_req: Request, res: Response) => {
  res.status(200).json({ data: await listAdminCoupons() });
});

adminRouter.post('/admin/promotions', requireAuth, requireStaff, async (req: Request, res: Response) => {
  res.status(201).json({ data: await createAdminCoupon(parseBody(adminCouponSchema, req.body)) });
});

adminRouter.patch('/admin/promotions/:id', requireAuth, requireStaff, async (req: Request, res: Response) => {
  res.status(200).json({ data: await updateAdminCoupon(String(req.params.id), parseBody(adminCouponSchema, req.body)) });
});

adminRouter.delete('/admin/promotions/:id', requireAuth, requireStaff, async (req: Request, res: Response) => {
  await deleteAdminCoupon(String(req.params.id));
  res.status(204).send();
});

adminRouter.get('/admin/shipping', requireAuth, requireStaff, async (_req: Request, res: Response) => {
  res.status(200).json({ data: await listAdminShippingZones() });
});

adminRouter.patch('/admin/shipping/:code', requireAuth, requireStaff, async (req: Request, res: Response) => {
  res.status(200).json({
    data: await updateAdminShippingZone(String(req.params.code), parseBody(adminShippingSchema, req.body)),
  });
});

adminRouter.get('/admin/quotes', requireAuth, requireStaff, async (_req: Request, res: Response) => {
  res.status(200).json({ data: await listAdminQuotes() });
});

adminRouter.get('/admin/quotes/:reference', requireAuth, requireStaff, async (req: Request, res: Response) => {
  res.status(200).json({ data: await getAdminQuote(String(req.params.reference)) });
});

adminRouter.delete('/admin/quotes/:reference', requireAuth, requireStaff, async (req: Request, res: Response) => {
  await deleteAdminQuote(String(req.params.reference));
  res.status(200).json({ data: { deleted: true } });
});

adminRouter.patch('/admin/quotes/:reference', requireAuth, requireStaff, async (req: Request, res: Response) => {
  res.status(200).json({
    data: await updateAdminQuote(String(req.params.reference), parseBody(adminQuoteUpdateSchema, req.body)),
  });
});

adminRouter.post('/admin/quotes/:reference/convert', requireAuth, requireStaff, async (req: Request, res: Response) => {
  res.status(200).json({ data: await convertAdminQuote(String(req.params.reference)) });
});

adminRouter.get('/admin/quotes/:reference/pdf', requireAuth, requireStaff, async (req: Request, res: Response) => {
  const pdf = await buildAdminQuotePdf(String(req.params.reference));
  res.setHeader('Content-Type', 'application/pdf');
  res.setHeader('Content-Disposition', `attachment; filename="${req.params.reference}.pdf"`);
  res.status(200).send(pdf);
});

adminRouter.get('/admin/quotes/:reference/files/:fileId', requireAuth, requireStaff, async (req: Request, res: Response) => {
  const file = await getAdminQuoteFile(String(req.params.reference), String(req.params.fileId));
  res.setHeader('Content-Type', file.mimeType);
  res.setHeader('Content-Disposition', safeContentDisposition(file.name));
  res.status(200).send(file.buffer);
});

adminRouter.get('/admin/nfc/jobs', requireAuth, requireStaff, async (_req: Request, res: Response) => {
  res.status(200).json({ data: await listAdminNfcJobs() });
});

adminRouter.patch('/admin/nfc/jobs/:id', requireAuth, requireStaff, async (req: Request, res: Response) => {
  const input = parseBody(adminNfcJobSchema, req.body);
  res.status(200).json({ data: await updateAdminNfcJob(String(req.params.id), input.status, input.linkToProgram) });
});

adminRouter.get('/admin/nfc/links', requireAuth, requireStaff, async (_req: Request, res: Response) => {
  res.status(200).json({ data: await listAdminNfcLinks() });
});

adminRouter.post('/admin/nfc/links', requireAuth, requireStaff, async (req: Request, res: Response) => {
  const input = parseBody(adminNfcLinkSchema, req.body);
  res.status(201).json({ data: await createAdminNfcLink(input.destinationUrl) });
});

adminRouter.patch('/admin/nfc/links/:id', requireAuth, requireStaff, async (req: Request, res: Response) => {
  res.status(200).json({
    data: await updateAdminNfcLink(String(req.params.id), parseBody(adminNfcLinkSchema.partial(), req.body)),
  });
});

adminRouter.get('/admin/reviews', requireAuth, requireStaff, async (_req: Request, res: Response) => {
  res.status(200).json({ data: await listAdminReviews() });
});

adminRouter.patch('/admin/reviews/:id', requireAuth, requireStaff, async (req: Request, res: Response) => {
  const input = parseBody(adminReviewStatusSchema, req.body);
  res.status(200).json({ data: await updateAdminReview(String(req.params.id), input.status) });
});

adminRouter.get('/admin/notifications', requireAuth, requireStaff, async (_req: Request, res: Response) => {
  res.status(200).json({ data: await listAdminNotifications() });
});

adminRouter.patch('/admin/notifications/:id/read', requireAuth, requireStaff, async (req: Request, res: Response) => {
  res.status(200).json({ data: await markAdminNotificationRead(String(req.params.id)) });
});

adminRouter.get('/admin/banners', requireAuth, requireStaff, async (_req: Request, res: Response) => {
  res.status(200).json({ data: await listAdminBanners() });
});

adminRouter.post('/admin/banners', requireAuth, requireStaff, async (req: Request, res: Response) => {
  res.status(200).json({ data: await saveAdminBanner(parseBody(adminBannerSchema, req.body)) });
});

adminRouter.get('/admin/faqs', requireAuth, requireStaff, async (_req: Request, res: Response) => {
  res.status(200).json({ data: await listAdminFaqs() });
});

adminRouter.post('/admin/faqs', requireAuth, requireStaff, async (req: Request, res: Response) => {
  res.status(200).json({ data: await saveAdminFaq(parseBody(adminFaqSchema, req.body)) });
});

adminRouter.get('/admin/settings', requireAuth, requireStaff, async (_req: Request, res: Response) => {
  res.status(200).json({ data: await getAdminSettings() });
});

adminRouter.patch('/admin/settings', requireAuth, requireStaff, async (req: Request, res: Response) => {
  res.status(200).json({ data: await updateAdminSettings(parseBody(adminSettingsSchema, req.body)) });
});

adminRouter.get('/admin/users', requireAuth, requireStaff, async (_req: Request, res: Response) => {
  res.status(200).json({ data: await listAdminUsers() });
});

adminRouter.patch(
  '/admin/users/:id/roles',
  requireAuth,
  requireRoles('super_admin', 'admin'),
  async (req: Request, res: Response) => {
    const input = parseBody(adminUserRolesSchema, req.body);
    res.status(200).json({ data: await updateAdminUserRoles(String(req.params.id), input.roles) });
  },
);

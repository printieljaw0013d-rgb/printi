import type {
  AdminDashboard,
  CatalogProduct,
  DashboardNamedValue,
  DashboardPoint,
  DashboardRange,
} from '@printi/shared';
import { AppError } from '../../middlewares/error-handler.js';
import { createServiceClient, isSupabaseConfigured } from '../../config/supabase.js';
import { listCategories, listProducts } from '../catalog/catalog.service.js';
import { listAllDemoOrders } from '../commerce/commerce.service.js';
import { demoShippingZones } from '../commerce/demo-shipping.js';
import { listAllDemoQuotes } from '../quotes/quotes.service.js';

interface DashboardOrder {
  reference: string;
  status: string;
  paymentStatus: string;
  totalMillimes: number;
  refundedMillimes: number;
  createdAt: string;
  governorateCode: string;
  customerName: string;
  customerEmail: string;
  items: Array<{ slug: string; sku: string; nameFr: string; quantity: number; lineTotalMillimes: number }>;
}

interface DashboardQuote {
  reference: string;
  projectName: string;
  status: string;
  createdAt: string;
}

function tunisYmd(value: Date | string) {
  return new Intl.DateTimeFormat('en-CA', { timeZone: 'Africa/Tunis' }).format(
    typeof value === 'string' ? new Date(value) : value,
  );
}

function startOfTunisDay(ymd: string) {
  return new Date(`${ymd}T00:00:00+01:00`);
}

function endOfTunisDay(ymd: string) {
  return new Date(`${ymd}T23:59:59.999+01:00`);
}

function shiftYmd(ymd: string, days: number) {
  const date = new Date(`${ymd}T12:00:00+01:00`);
  date.setUTCDate(date.getUTCDate() + days);
  return tunisYmd(date);
}

function resolveRange(range: DashboardRange, from?: string, to?: string) {
  const today = tunisYmd(new Date());
  const endYmd = to && /^\d{4}-\d{2}-\d{2}$/.test(to) ? to : today;
  let startYmd = endYmd;

  if (range === '7d') startYmd = shiftYmd(endYmd, -6);
  if (range === '30d') startYmd = shiftYmd(endYmd, -29);
  if (range === 'year') startYmd = `${endYmd.slice(0, 4)}-01-01`;
  if (range === 'custom' && from && /^\d{4}-\d{2}-\d{2}$/.test(from)) startYmd = from;

  return { start: startOfTunisDay(startYmd), end: endOfTunisDay(endYmd) };
}

function inRange(iso: string, start: Date, end: Date) {
  const time = new Date(iso).getTime();
  return time >= start.getTime() && time <= end.getTime();
}

function collectedMillimes(order: DashboardOrder) {
  if (order.paymentStatus === 'unpaid') {
    return 0;
  }
  return Math.max(0, order.totalMillimes - order.refundedMillimes);
}

function addNamed(map: Map<string, number>, name: string, value: number) {
  map.set(name, (map.get(name) ?? 0) + value);
}

function toNamed(map: Map<string, number>): DashboardNamedValue[] {
  return [...map.entries()]
    .map(([name, value]) => ({ name, value }))
    .sort((a, b) => b.value - a.value);
}

function governorateName(code: string) {
  return demoShippingZones.find((zone) => zone.code === code)?.nameFr ?? code;
}

async function loadAllProducts(): Promise<CatalogProduct[]> {
  const items: CatalogProduct[] = [];
  let page = 1;

  for (;;) {
    const result = await listProducts({ page, limit: 48, sort: 'popular' });
    items.push(...result.items);
    if (page >= result.totalPages) {
      break;
    }
    page += 1;
  }

  return items;
}

async function loadDemoOrders(): Promise<DashboardOrder[]> {
  return listAllDemoOrders().map((order) => ({
    reference: order.reference,
    status: order.status,
    paymentStatus: order.paymentStatus,
    totalMillimes: order.totalMillimes,
    refundedMillimes: order.paymentStatus === 'refunded' ? order.totalMillimes : 0,
    createdAt: order.createdAt,
    governorateCode: order.customer.governorateCode,
    customerName: `${order.customer.firstName} ${order.customer.lastName}`,
    customerEmail: order.customer.email ?? '',
    items: order.items.map((item) => ({
      slug: item.slug,
      sku: item.slug,
      nameFr: item.nameFr,
      quantity: item.quantity,
      lineTotalMillimes: item.lineTotalMillimes,
    })),
  }));
}

async function loadSupabaseOrders(): Promise<DashboardOrder[]> {
  const client = createServiceClient();
  if (!client) {
    throw new AppError(503, 'DASHBOARD_UNAVAILABLE', 'Le tableau de bord est temporairement indisponible.');
  }

  const { data, error } = await client
    .from('orders')
    .select(
      'reference, status, payment_status, total_millimes, created_at, shipping_governorate_code, customer_first_name, customer_last_name, customer_email, order_items(sku, product_name_fr, quantity, line_total_millimes), payments(refunded_millimes)',
    )
    .order('created_at', { ascending: false });

  if (error) {
    throw new AppError(500, 'DASHBOARD_FAILED', 'Impossible de charger les statistiques.');
  }

  return (data ?? []).map((order) => {
    const payments = Array.isArray(order.payments) ? order.payments : [];
    const refundedMillimes = payments.reduce((sum, payment) => sum + (payment.refunded_millimes ?? 0), 0);
    return {
      reference: order.reference,
      status: order.status,
      paymentStatus: order.payment_status,
      totalMillimes: order.total_millimes,
      refundedMillimes: order.payment_status === 'refunded' && refundedMillimes === 0 ? order.total_millimes : refundedMillimes,
      createdAt: order.created_at,
      governorateCode: order.shipping_governorate_code,
      customerName: `${order.customer_first_name} ${order.customer_last_name}`,
      customerEmail: order.customer_email ?? '',
      items: (Array.isArray(order.order_items) ? order.order_items : []).map((item) => ({
        slug: item.sku,
        sku: item.sku,
        nameFr: item.product_name_fr,
        quantity: item.quantity,
        lineTotalMillimes: item.line_total_millimes,
      })),
    };
  });
}

async function loadQuotes(): Promise<DashboardQuote[]> {
  if (!isSupabaseConfigured()) {
    return listAllDemoQuotes().map((quote) => ({
      reference: quote.reference,
      projectName: quote.projectName,
      status: quote.status,
      createdAt: quote.createdAt,
    }));
  }

  const client = createServiceClient();
  if (!client) {
    throw new AppError(503, 'DASHBOARD_UNAVAILABLE', 'Le tableau de bord est temporairement indisponible.');
  }

  const { data, error } = await client
    .from('quote_requests')
    .select('id, status, project_name, created_at')
    .order('created_at', { ascending: false });

  if (error) {
    throw new AppError(500, 'DASHBOARD_FAILED', 'Impossible de charger les statistiques.');
  }

  return (data ?? []).map((quote) => ({
    reference: quote.id,
    projectName: quote.project_name,
    status: quote.status,
    createdAt: quote.created_at,
  }));
}

export async function getAdminDashboard(
  range: DashboardRange,
  from?: string,
  to?: string,
): Promise<AdminDashboard> {
  const { start, end } = resolveRange(range, from, to);
  const orders = (isSupabaseConfigured() ? await loadSupabaseOrders() : await loadDemoOrders())
    .filter((order) => inRange(order.createdAt, start, end))
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  const quotes = (await loadQuotes())
    .filter((quote) => inRange(quote.createdAt, start, end))
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  const products = await loadAllProducts();
  const categories = await listCategories();
  const categoryNames = new Map(categories.map((category) => [category.slug, category.nameFr]));
  const productCategory = new Map<string, string>();
  for (const product of products) {
    productCategory.set(product.slug, product.categorySlug);
    productCategory.set(product.sku, product.categorySlug);
  }

  const collectedRevenueMillimes = orders.reduce((sum, order) => sum + collectedMillimes(order), 0);
  const customerEmails = [...new Set(orders.map((order) => order.customerEmail).filter(Boolean))];

  const seriesMap = new Map<string, DashboardPoint>();
  const categoryMap = new Map<string, number>();
  const productMap = new Map<string, number>();
  const statusMap = new Map<string, number>();
  const governorateMap = new Map<string, number>();

  for (const order of orders) {
    const label = tunisYmd(order.createdAt);
    const point = seriesMap.get(label) ?? { label, revenueMillimes: 0, orders: 0 };
    point.orders += 1;
    point.revenueMillimes += collectedMillimes(order);
    seriesMap.set(label, point);
    addNamed(statusMap, order.status, 1);
    addNamed(governorateMap, governorateName(order.governorateCode), order.totalMillimes);
    for (const item of order.items) {
      const categorySlug = productCategory.get(item.slug) ?? productCategory.get(item.sku) ?? 'autres';
      addNamed(categoryMap, categoryNames.get(categorySlug) ?? categorySlug, item.lineTotalMillimes);
      addNamed(productMap, item.nameFr, item.quantity);
    }
  }

  return {
    range,
    from: start.toISOString(),
    to: end.toISOString(),
    kpis: {
      collectedRevenueMillimes,
      orderCount: orders.length,
      pendingOrders: orders.filter((order) => order.status === 'pending').length,
      productionOrders: orders.filter((order) => order.status === 'in_production').length,
      deliveredOrders: orders.filter((order) => order.status === 'delivered').length,
      customerCount: customerEmails.length,
      averageCartMillimes: orders.length
        ? Math.round(orders.reduce((sum, order) => sum + order.totalMillimes, 0) / orders.length)
        : 0,
      outOfStockProducts: products.filter((product) => product.stockQuantity <= 0).length,
      quoteRequests: quotes.length,
    },
    revenueSeries: [...seriesMap.values()].sort((a, b) => a.label.localeCompare(b.label)),
    salesByCategory: toNamed(categoryMap),
    topProducts: toNamed(productMap).slice(0, 5),
    ordersByStatus: toNamed(statusMap),
    salesByGovernorate: toNamed(governorateMap),
    latestOrders: orders.slice(0, 5).map((order) => ({
      reference: order.reference,
      customerName: order.customerName,
      status: order.status,
      totalMillimes: order.totalMillimes,
      createdAt: order.createdAt,
    })),
    latestCustomers: customerEmails.slice(0, 5).map((email) => {
      const order = orders.find((item) => item.customerEmail === email);
      return {
        name: order?.customerName ?? email,
        email,
        createdAt: order?.createdAt ?? '',
      };
    }),
    stockAlerts: products
      .filter((product) => product.stockQuantity <= 3)
      .map((product) => ({
        slug: product.slug,
        nameFr: product.nameFr,
        nameEn: product.nameEn,
        stockQuantity: product.stockQuantity,
      })),
    latestQuotes: quotes.slice(0, 5).map((quote) => ({
      reference: quote.reference,
      projectName: quote.projectName,
      status: quote.status,
      createdAt: quote.createdAt,
    })),
  };
}

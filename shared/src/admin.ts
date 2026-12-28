export type DashboardRange = 'today' | '7d' | '30d' | 'year' | 'custom';

export interface DashboardKpis {
  collectedRevenueMillimes: number;
  orderCount: number;
  pendingOrders: number;
  productionOrders: number;
  deliveredOrders: number;
  customerCount: number;
  averageCartMillimes: number;
  outOfStockProducts: number;
  quoteRequests: number;
}

export interface DashboardPoint {
  label: string;
  revenueMillimes: number;
  orders: number;
}

export interface DashboardNamedValue {
  name: string;
  value: number;
}

export interface DashboardOrderRow {
  reference: string;
  customerName: string;
  status: string;
  totalMillimes: number;
  createdAt: string;
}

export interface DashboardCustomerRow {
  name: string;
  email: string;
  createdAt: string;
}

export interface DashboardStockAlert {
  slug: string;
  nameFr: string;
  nameEn: string;
  stockQuantity: number;
}

export interface DashboardQuoteRow {
  reference: string;
  projectName: string;
  status: string;
  createdAt: string;
}

export interface AdminDashboard {
  range: DashboardRange;
  from: string;
  to: string;
  kpis: DashboardKpis;
  revenueSeries: DashboardPoint[];
  salesByCategory: DashboardNamedValue[];
  topProducts: DashboardNamedValue[];
  ordersByStatus: DashboardNamedValue[];
  salesByGovernorate: DashboardNamedValue[];
  latestOrders: DashboardOrderRow[];
  latestCustomers: DashboardCustomerRow[];
  stockAlerts: DashboardStockAlert[];
  latestQuotes: DashboardQuoteRow[];
}

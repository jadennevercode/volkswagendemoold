/**
 * Wire types shared by every screen. Mirrors docs/DEMO-CONTRACT.md §4 and the
 * backend Pydantic models exactly — if one side changes, both change.
 */

export type OrderStatus =
  | 'DRAFT'
  | 'DEPOSITED'
  | 'LOCKED'
  | 'IN_PRODUCTION'
  | 'OFF_LINE'
  | 'IN_TRANSIT'
  | 'READY_FOR_DELIVERY'
  | 'DELIVERED'
  | 'COMPLETED'
  | 'CANCELLED';

export type ChangeReason =
  | 'PRODUCTION_RESCHEDULE'
  | 'LOGISTICS_DELAY'
  | 'CUSTOMS_HOLD'
  | 'CUSTOMER_REQUEST'
  | 'DEALER_ADJUST';

export type RoleCode =
  | 'SALES_CONSULTANT'
  | 'DELIVERY_ADVISOR'
  | 'CUSTOMER_SERVICE'
  | 'OPERATIONS_SUPERVISOR'
  | 'REGIONAL_MANAGER'
  | 'SYSTEM_ADMIN';

export type QuickFilter = 'all' | 'pending_delivery' | 'this_week' | 'overdue' | 'mine';

export interface Permissions {
  viewOrderDetail: boolean;
  viewFullPhone: boolean;
  createOrder: boolean;
  changeDeliveryDate: boolean;
  cancelOrder: boolean;
  addRemark: boolean;
  exportOrders: boolean;
  viewAuditTrail: boolean;
}

export interface SessionUser {
  userId: string;
  name: string;
  role: RoleCode;
  roleLabel: string;
  storeId: string;
  storeName: string;
  region: string;
  scopeLabel: string;
}

export interface Session {
  user: SessionUser;
  permissions: Permissions;
  availableRoles: Array<{ role: RoleCode; label: string; name: string; scopeLabel: string }>;
}

export interface EnumOption {
  code: string;
  label: string;
}

export interface StoreOption {
  storeId: string;
  name: string;
  region: string;
  city: string;
  timezoneLabel: string;
}

export interface ModelOption {
  modelCode: string;
  modelName: string;
}

export interface Dictionaries {
  orderStatuses: EnumOption[];
  changeReasons: EnumOption[];
  orderTypes: EnumOption[];
  sourceChannels: EnumOption[];
  productionStatuses: EnumOption[];
  logisticsStatuses: EnumOption[];
  paymentMethods: EnumOption[];
  models: ModelOption[];
  /** Stores the caller may filter by — bound by data permission. */
  stores: StoreOption[];
  /**
   * Every store in the network, for display-only chrome such as the top-bar
   * switcher. Confers no access; the server still scopes every query by role.
   */
  networkStores: StoreOption[];
  deliveryAdvisors: string[];
}

export interface OrderListItem {
  orderNo: string;
  customerName: string;
  customerPhoneMasked: string;
  modelCode: string;
  modelName: string;
  configurationName: string;
  exteriorColorName: string;
  exteriorColorHex: string;
  orderStatus: OrderStatus;
  /** Naive `YYYY-MM-DD`. No time, no timezone — PRD §10 P1/P2. */
  estimatedDeliveryDate: string | null;
  dealerName: string;
  deliveryAdvisor: string;
  createdAt: string;
}

/** A list row as the server returns it: badge flags are computed on the server (WI-002 7.1-7.3). */
export interface OrderListRow extends OrderListItem {
  /** Past the estimated date, pending delivery. */
  overdue: boolean;
  /** Due within six days from the business date, pending delivery, no window yet. */
  atRisk: boolean;
}

/** Drill-through codes from the dashboard tiles (WI-002 API-2). */
export type AppointmentCode = 'confirmed' | 'date_only' | 'at_risk_or_overdue' | 'unnotified';

export interface DashboardTile {
  key: AppointmentCode;
  label: string;
  count: number;
  drillThrough: string;
  footnote: string | null;
  /** At-risk / overdue tile only: the two numbers beneath the count. */
  overdue?: number | null;
  atRisk?: number | null;
}

export interface DeliveryAppointmentDashboard {
  /** Naive `YYYY-MM-DD` business date; the same value the order list uses. */
  asOf: string;
  emptyMessage: string | null;
  tiles: DashboardTile[];
}

export interface OrderListResponse {
  items: OrderListRow[];
  total: number;
  page: number;
  pageSize: number;
  quickFilterCounts: Record<QuickFilter, number>;
  /** Business date the badges and appointment counts were computed on. */
  asOf: string;
}

export interface OptionPackage {
  code: string;
  name: string;
  price: number;
}

export interface DeliveryWindow {
  startAt: string;
  endAt: string;
  storeTimezone: string;
}

export interface NotificationRecord {
  recordId: string;
  orderId: string;
  changeId: string;
  channel: string;
  sentAt: string;
  content: string;
  retainedUntil: string;
}

export interface Order {
  orderId: string;
  orderNo: string;
  orderType: string;
  sourceChannel: string;
  customerId: string;
  customerName: string;
  customerPhoneMasked: string;
  customerIdType: string;
  customerIdMasked: string;
  dealerId: string;
  dealerName: string;
  dealerCity: string;
  dealerTimezoneLabel: string;
  salesConsultant: string;
  deliveryAdvisor: string;
  orderStatus: OrderStatus;
  modelCode: string;
  modelName: string;
  configurationName: string;
  exteriorColor: string;
  exteriorColorHex: string;
  interiorColor: string;
  interiorColorHex: string;
  wheelOption: string;
  optionPackages: OptionPackage[];
  listPrice: number;
  discountAmount: number;
  totalPrice: number;
  depositAmount: number;
  paidAmount: number;
  balanceAmount: number;
  currency: string;
  paymentMethod: string;
  financePlanCode: string | null;
  /** Naive `YYYY-MM-DD`. V1.0 limitation: single point in time, no timezone. */
  estimatedDeliveryDate: string | null;
  deliveryWindow: DeliveryWindow | null;
  estimatedArrivalDate: string | null;
  actualDeliveryDate: string | null;
  manualOverride: boolean;
  vin: string | null;
  productionStatus: string;
  offLineDate: string | null;
  logisticsStatus: string;
  logisticsLocation: string | null;
  licensePlateCity: string;
  insuranceFlag: boolean;
  insuranceProvider: string | null;
  remark: string | null;
  createdBy: string;
  createdAt: string;
  updatedBy: string;
  updatedAt: string;
}

export interface PaymentRecord {
  paymentId: string;
  orderId: string;
  paymentType: string;
  amount: number;
  currency: string;
  method: string;
  paidAt: string | null;
  transactionNo: string;
  status: string;
}

export interface OperationLog {
  logId: string;
  orderId: string;
  operatorId: string;
  operatorName: string;
  operatorRole: string;
  operationType: string;
  fieldName: string | null;
  oldValue: string | null;
  newValue: string | null;
  remark: string | null;
  operatedAt: string;
  ip: string;
}

export interface VehicleTrackingNode {
  nodeId: string;
  orderId: string;
  nodeType: string;
  nodeLabel: string;
  occurredAt: string;
  location: string;
  source: string;
}

/** Server badge flags for one order, computed on the business date (WI-002 7.1). */
export interface DeliveryDetailFlags {
  overdue: boolean;
  atRisk: boolean;
}

export interface OrderDetailResponse extends DeliveryDetailFlags {
  /** Business date the flags were computed on. */
  asOf: string;
  order: Order;
  payments: PaymentRecord[];
  logs: OperationLog[];
  notifications: NotificationRecord[];
  trackingNodes: VehicleTrackingNode[];
  permissions: Pick<Permissions, 'changeDeliveryDate' | 'addRemark' | 'viewFullPhone' | 'viewAuditTrail'>;
}

export interface ApiErrorBody {
  error: { code: string; message: string };
}

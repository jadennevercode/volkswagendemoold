import type {
  AppointmentCode,
  ChangeReason,
  DeliveryAppointmentDashboard,
  Dictionaries,
  OrderDetailResponse,
  OrderListResponse,
  QuickFilter,
  RoleCode,
  Session,
} from './types';

const BASE = '/api';

/** Role is a demo-time identity switch; the server re-derives scope from it. */
let activeRole: RoleCode | null = null;

export function setActiveRole(role: RoleCode | null): void {
  activeRole = role;
}

export class ApiError extends Error {
  readonly code: string;
  readonly status: number;

  constructor(code: string, message: string, status: number) {
    super(message);
    this.name = 'ApiError';
    this.code = code;
    this.status = status;
  }
}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const headers = new Headers(init?.headers);
  headers.set('Accept', 'application/json');
  if (init?.body) headers.set('Content-Type', 'application/json');
  if (activeRole) headers.set('X-Demo-Role', activeRole);

  let response: Response;
  try {
    response = await fetch(`${BASE}${path}`, { ...init, headers });
  } catch {
    // Network-level failure still has to reach the user as a real message.
    throw new ApiError('NETWORK_UNAVAILABLE', 'Unable to reach the order service.', 0);
  }

  if (!response.ok) {
    let code = 'UNEXPECTED_ERROR';
    let message = 'The request could not be completed.';
    try {
      const body = await response.json();
      if (body?.error?.code) code = body.error.code;
      if (body?.error?.message) message = body.error.message;
    } catch {
      /* non-JSON error body — keep the defaults */
    }
    throw new ApiError(code, message, response.status);
  }

  return (await response.json()) as T;
}

export interface OrderQuery {
  orderNo?: string;
  customerName?: string;
  customerPhone?: string;
  modelCodes?: string[];
  statuses?: string[];
  storeId?: string;
  advisorId?: string;
  orderedFrom?: string;
  orderedTo?: string;
  etaFrom?: string;
  etaTo?: string;
  quickFilter?: QuickFilter;
  appointment?: AppointmentCode;
  page?: number;
  pageSize?: number;
  sortBy?: string;
  sortDir?: 'asc' | 'desc';
}

export function buildOrderQuery(query: OrderQuery): string {
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(query)) {
    if (value === undefined || value === null || value === '') continue;
    if (Array.isArray(value)) {
      value.forEach((entry) => params.append(key, String(entry)));
    } else {
      params.set(key, String(value));
    }
  }
  return params.toString();
}

export const api = {
  getSession: () => request<Session>('/session'),

  getDictionaries: () => request<Dictionaries>('/dictionaries'),

  getOrders: (query: OrderQuery) => {
    const qs = buildOrderQuery(query);
    return request<OrderListResponse>(`/orders${qs ? `?${qs}` : ''}`);
  },

  getDeliveryAppointments: () =>
    request<DeliveryAppointmentDashboard>('/dashboard/delivery-appointments'),

  getOrder: (orderNo: string) => request<OrderDetailResponse>(`/orders/${orderNo}`),

  changeDeliveryDate: (
    orderNo: string,
    payload: { newDate: string; reason: ChangeReason; remark?: string },
  ) =>
    request<OrderDetailResponse>(`/orders/${orderNo}/delivery-date`, {
      method: 'PATCH',
      body: JSON.stringify(payload),
    }),

  changeDeliveryWindow: (
    orderNo: string,
    payload: {
      startAt: string;
      endAt: string;
      storeTimezone: string;
      source: 'MANUAL' | 'APS';
      changeId: string;
      reason: ChangeReason;
      remark?: string;
      releaseManualOverride?: boolean;
    },
  ) =>
    request<OrderDetailResponse>(`/orders/${orderNo}/delivery-window`, {
      method: 'PATCH',
      body: JSON.stringify(payload),
    }),

  addRemark: (orderNo: string, text: string) =>
    request<OrderDetailResponse>(`/orders/${orderNo}/remarks`, {
      method: 'POST',
      body: JSON.stringify({ text }),
    }),

  /** Unmasking is an audited action — the server writes a log entry. */
  revealPhone: (orderNo: string) =>
    request<{ phone: string }>(`/orders/${orderNo}/reveal-phone`, { method: 'POST' }),
};

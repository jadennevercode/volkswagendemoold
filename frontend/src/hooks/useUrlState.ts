/**
 * Order-list view state, serialised into the query string.
 *
 * A real console lets an operator paste the URL of "overdue Munich orders,
 * page 3" into a chat window and have a colleague land on exactly that view.
 * Keeping the state in the URL also means reload and browser-back behave,
 * which is one of the cheapest realism signals in the product.
 *
 * Only non-default values are written, so the clean list is just `/orders`.
 */

import { useCallback, useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import type { AppointmentCode, QuickFilter } from '@/lib/types';

export interface OrderListState {
  orderNo: string;
  customerName: string;
  customerPhone: string;
  modelCodes: string[];
  statuses: string[];
  storeId: string;
  advisorId: string;
  orderedFrom: string;
  orderedTo: string;
  etaFrom: string;
  etaTo: string;
  quickFilter: QuickFilter;
  /** Drill-through from the Workbench dashboard, or '' for none (WI-002 3.1). */
  appointment: AppointmentCode | '';
  page: number;
  pageSize: number;
}

export const PAGE_SIZES = [20, 50, 100] as const;

export const APPOINTMENT_CODES: readonly AppointmentCode[] = [
  'confirmed',
  'date_only',
  'at_risk_or_overdue',
  'unnotified',
];

function isAppointmentCode(value: string | null): value is AppointmentCode {
  return value !== null && (APPOINTMENT_CODES as readonly string[]).includes(value);
}

export const QUICK_FILTERS: readonly QuickFilter[] = [
  'all',
  'pending_delivery',
  'this_week',
  'overdue',
  'mine',
];

export const DEFAULT_ORDER_LIST_STATE: OrderListState = {
  orderNo: '',
  customerName: '',
  customerPhone: '',
  modelCodes: [],
  statuses: [],
  storeId: '',
  advisorId: '',
  orderedFrom: '',
  orderedTo: '',
  etaFrom: '',
  etaTo: '',
  quickFilter: 'all',
  appointment: '',
  page: 1,
  pageSize: 20,
};

/** Single-value search fields, all `string` on the state object. */
type ScalarFilterKey =
  | 'appointment'
  | 'orderNo'
  | 'customerName'
  | 'customerPhone'
  | 'storeId'
  | 'advisorId'
  | 'orderedFrom'
  | 'orderedTo'
  | 'etaFrom'
  | 'etaTo';

const SCALAR_KEYS: readonly ScalarFilterKey[] = [
  'appointment',
  'orderNo',
  'customerName',
  'customerPhone',
  'storeId',
  'advisorId',
  'orderedFrom',
  'orderedTo',
  'etaFrom',
  'etaTo',
];

/** Text and choice fields only — page/pageSize/quickFilter are not "filters". */
const FILTER_KEYS: readonly (ScalarFilterKey | 'modelCodes' | 'statuses')[] = [
  ...SCALAR_KEYS,
  'modelCodes',
  'statuses',
];

function isQuickFilter(value: string | null): value is QuickFilter {
  return value !== null && (QUICK_FILTERS as readonly string[]).includes(value);
}

function readPageSize(value: string | null): number {
  const parsed = Number(value);
  return (PAGE_SIZES as readonly number[]).includes(parsed)
    ? parsed
    : DEFAULT_ORDER_LIST_STATE.pageSize;
}

function readPage(value: string | null): number {
  const parsed = Number(value);
  return Number.isInteger(parsed) && parsed >= 1 ? parsed : 1;
}

/** Query string → state. Unknown or malformed values fall back to defaults. */
export function parseOrderListState(input: string | URLSearchParams): OrderListState {
  const params = typeof input === 'string' ? new URLSearchParams(input) : input;
  const next: OrderListState = { ...DEFAULT_ORDER_LIST_STATE };

  for (const key of SCALAR_KEYS) {
    if (key === 'appointment') continue; // validated below
    const value = params.get(key);
    if (value) next[key] = value;
  }

  // An unknown appointment code is dropped rather than sent to the server as a 400.
  const appointment = params.get('appointment');
  next.appointment = isAppointmentCode(appointment) ? appointment : '';

  next.modelCodes = params.getAll('modelCodes').filter(Boolean);
  next.statuses = params.getAll('statuses').filter(Boolean);

  const quickFilter = params.get('quickFilter');
  if (isQuickFilter(quickFilter)) next.quickFilter = quickFilter;

  next.page = readPage(params.get('page'));
  next.pageSize = readPageSize(params.get('pageSize'));

  return next;
}

/** State → query string, omitting everything that is still at its default. */
export function serialiseOrderListState(state: OrderListState): string {
  const params = new URLSearchParams();

  for (const key of SCALAR_KEYS) {
    const value = state[key];
    if (value) params.set(key, value);
  }
  state.modelCodes.forEach((code) => params.append('modelCodes', code));
  state.statuses.forEach((status) => params.append('statuses', status));

  if (state.quickFilter !== DEFAULT_ORDER_LIST_STATE.quickFilter) {
    params.set('quickFilter', state.quickFilter);
  }
  if (state.page !== DEFAULT_ORDER_LIST_STATE.page) params.set('page', String(state.page));
  if (state.pageSize !== DEFAULT_ORDER_LIST_STATE.pageSize) {
    params.set('pageSize', String(state.pageSize));
  }

  return params.toString();
}

/** True when at least one search-panel field carries a value. */
export function hasActiveFilters(state: OrderListState): boolean {
  return FILTER_KEYS.some((key) => {
    const value = state[key];
    return Array.isArray(value) ? value.length > 0 : Boolean(value);
  });
}

export function countActiveFilters(state: OrderListState): number {
  return FILTER_KEYS.reduce((total, key) => {
    const value = state[key];
    if (Array.isArray(value)) return total + (value.length > 0 ? 1 : 0);
    return total + (value ? 1 : 0);
  }, 0);
}

/**
 * Any change to a filter invalidates the current page — staying on page 4
 * after narrowing the result set to 3 rows is the classic console bug.
 */
export function applyPatch(
  state: OrderListState,
  patch: Partial<OrderListState>,
): OrderListState {
  const next: OrderListState = { ...state, ...patch };
  const changesResultSet = Object.keys(patch).some(
    (key) => key !== 'page' && key !== 'pageSize',
  );
  if (changesResultSet && patch.page === undefined) next.page = 1;
  if (patch.pageSize !== undefined && patch.page === undefined) next.page = 1;
  return next;
}

export interface OrderListUrlState {
  state: OrderListState;
  /** Merge a partial update; resets to page 1 unless the patch sets a page. */
  patch: (patch: Partial<OrderListState>) => void;
  /** Clear every search field but keep the quick filter and page size. */
  resetFilters: () => void;
}

export function useOrderListUrlState(): OrderListUrlState {
  const [searchParams, setSearchParams] = useSearchParams();

  const state = useMemo(() => parseOrderListState(searchParams), [searchParams]);

  const write = useCallback(
    (next: OrderListState) => {
      // `replace` — filter churn must not bury the previous page in history.
      setSearchParams(serialiseOrderListState(next), { replace: true });
    },
    [setSearchParams],
  );

  const patch = useCallback(
    (partial: Partial<OrderListState>) => write(applyPatch(state, partial)),
    [state, write],
  );

  const resetFilters = useCallback(() => {
    write({
      ...DEFAULT_ORDER_LIST_STATE,
      quickFilter: state.quickFilter,
      pageSize: state.pageSize,
    });
  }, [state.quickFilter, state.pageSize, write]);

  return { state, patch, resetFilters };
}

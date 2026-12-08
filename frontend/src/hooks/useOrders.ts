/**
 * Order data access.
 *
 * Two concerns beyond "call the API":
 *
 * 1. **Staleness.** Filters change faster than a 300-600 ms backend responds.
 *    Every request carries a generation number and a late response from an
 *    older generation is discarded, so the table can never show the result of
 *    a query the user has already moved past. (`apiClient` owns `fetch` and
 *    does not expose an `AbortSignal`, so cancellation is enforced here at the
 *    consumer boundary rather than at the transport.)
 * 2. **Typing.** Free-text fields are debounced so a nine-character order
 *    number is one request, not nine.
 *
 * Errors are never swallowed: they land in `error` for the caller to render.
 */

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ApiError, api, buildOrderQuery, type OrderQuery } from '@/lib/apiClient';
import type { OrderDetailResponse, OrderListResponse } from '@/lib/types';
import type { OrderListState } from './useUrlState';

export const TEXT_DEBOUNCE_MS = 300;

export function useDebouncedValue<T>(value: T, delay: number): T {
  const [debounced, setDebounced] = useState(value);

  useEffect(() => {
    if (delay <= 0) {
      setDebounced(value);
      return;
    }
    const timer = window.setTimeout(() => setDebounced(value), delay);
    return () => window.clearTimeout(timer);
  }, [value, delay]);

  return debounced;
}

function toMessage(cause: unknown): string {
  if (cause instanceof ApiError) return cause.message;
  if (cause instanceof Error) return cause.message;
  return 'The request could not be completed.';
}

/** View state to wire query. Empty strings are dropped by `buildOrderQuery`. */
export function toOrderQuery(state: OrderListState): OrderQuery {
  return {
    orderNo: state.orderNo.trim(),
    customerName: state.customerName.trim(),
    customerPhone: state.customerPhone.trim(),
    modelCodes: state.modelCodes,
    statuses: state.statuses,
    storeId: state.storeId,
    advisorId: state.advisorId,
    orderedFrom: state.orderedFrom,
    orderedTo: state.orderedTo,
    etaFrom: state.etaFrom,
    etaTo: state.etaTo,
    quickFilter: state.quickFilter,
    // Empty means no drill-through; omitted from the query string.
    appointment: state.appointment || undefined,
    page: state.page,
    pageSize: state.pageSize,
  };
}

export interface OrderListResult {
  data: OrderListResponse | null;
  loading: boolean;
  error: string | null;
  /** Re-run the current query - used after a write made from the list. */
  refresh: () => void;
}

export function useOrderList(state: OrderListState): OrderListResult {
  // Only the free-text fields wait; picking a status or a page is immediate.
  // JSON-encoded so a customer name containing a space stays one field.
  const textKey = JSON.stringify([
    state.orderNo.trim(),
    state.customerName.trim(),
    state.customerPhone.trim(),
  ]);
  const debouncedTextKey = useDebouncedValue(textKey, TEXT_DEBOUNCE_MS);

  const query = useMemo<OrderQuery>(() => {
    const [orderNo, customerName, customerPhone] = JSON.parse(debouncedTextKey) as [
      string,
      string,
      string,
    ];
    return { ...toOrderQuery(state), orderNo, customerName, customerPhone };
  }, [state, debouncedTextKey]);

  const queryKey = buildOrderQuery(query);
  const queryRef = useRef(query);
  queryRef.current = query;

  const [data, setData] = useState<OrderListResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [nonce, setNonce] = useState(0);
  const generation = useRef(0);

  useEffect(() => {
    const current = ++generation.current;
    setLoading(true);
    setError(null);

    api
      .getOrders(queryRef.current)
      .then((response) => {
        if (current !== generation.current) return; // superseded by a newer query
        setData(response);
      })
      .catch((cause: unknown) => {
        if (current !== generation.current) return;
        setData(null);
        setError(toMessage(cause));
      })
      .finally(() => {
        if (current === generation.current) setLoading(false);
      });
  }, [queryKey, nonce]);

  const refresh = useCallback(() => setNonce((value) => value + 1), []);

  return { data, loading, error, refresh };
}

export interface OrderDetailResult {
  data: OrderDetailResponse | null;
  loading: boolean;
  error: string | null;
  refresh: () => void;
  /**
   * Adopt a detail bundle returned by a write endpoint. PATCH and POST return
   * the same shape as GET, so a successful change repaints the order and its
   * new audit entry without a second round trip.
   */
  applyDetail: (detail: OrderDetailResponse) => void;
}

export function useOrderDetail(orderNo: string | undefined): OrderDetailResult {
  const [data, setData] = useState<OrderDetailResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [nonce, setNonce] = useState(0);
  const generation = useRef(0);

  useEffect(() => {
    if (!orderNo) {
      setData(null);
      setLoading(false);
      setError('No order number was supplied.');
      return;
    }

    const current = ++generation.current;
    setLoading(true);
    setError(null);

    api
      .getOrder(orderNo)
      .then((response) => {
        if (current !== generation.current) return;
        setData(response);
      })
      .catch((cause: unknown) => {
        if (current !== generation.current) return;
        setData(null);
        setError(toMessage(cause));
      })
      .finally(() => {
        if (current === generation.current) setLoading(false);
      });
  }, [orderNo, nonce]);

  const refresh = useCallback(() => setNonce((value) => value + 1), []);

  const applyDetail = useCallback((detail: OrderDetailResponse) => {
    generation.current += 1; // any in-flight GET is now stale
    setData(detail);
    setError(null);
    setLoading(false);
  }, []);

  return { data, loading, error, refresh, applyDetail };
}

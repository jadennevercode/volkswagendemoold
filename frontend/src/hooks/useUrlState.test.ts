import { describe, expect, test } from 'vitest';
import {
  DEFAULT_ORDER_LIST_STATE,
  applyPatch,
  countActiveFilters,
  hasActiveFilters,
  parseOrderListState,
  serialiseOrderListState,
} from './useUrlState';

describe('parseOrderListState', () => {
  test('returns defaults for an empty query string', () => {
    expect(parseOrderListState('')).toEqual(DEFAULT_ORDER_LIST_STATE);
  });

  test('reads scalar filters, repeatable filters and pagination', () => {
    const state = parseOrderListState(
      'orderNo=SO-2026&customerName=Zhang+Li&modelCodes=XC7-LR&modelCodes=XD3-ST' +
        '&statuses=IN_TRANSIT&storeId=ST-MUC-01&quickFilter=overdue&page=3&pageSize=50',
    );

    expect(state.orderNo).toBe('SO-2026');
    expect(state.customerName).toBe('Zhang Li');
    expect(state.modelCodes).toEqual(['XC7-LR', 'XD3-ST']);
    expect(state.statuses).toEqual(['IN_TRANSIT']);
    expect(state.storeId).toBe('ST-MUC-01');
    expect(state.quickFilter).toBe('overdue');
    expect(state.page).toBe(3);
    expect(state.pageSize).toBe(50);
  });

  test('falls back to defaults for values the API would reject', () => {
    const state = parseOrderListState('quickFilter=everything&page=0&pageSize=37');

    expect(state.quickFilter).toBe('all');
    expect(state.page).toBe(1);
    expect(state.pageSize).toBe(20);
  });

  test('ignores a non-numeric page', () => {
    expect(parseOrderListState('page=abc').page).toBe(1);
  });
});

describe('serialiseOrderListState', () => {
  test('omits every value still at its default', () => {
    expect(serialiseOrderListState(DEFAULT_ORDER_LIST_STATE)).toBe('');
  });

  test('round-trips a fully populated state', () => {
    const state = {
      ...DEFAULT_ORDER_LIST_STATE,
      orderNo: 'SO-2026-000123',
      customerName: 'Zhang Li',
      customerPhone: '6721',
      modelCodes: ['XC7-LR', 'VT2-UP'],
      statuses: ['IN_TRANSIT', 'READY_FOR_DELIVERY'],
      storeId: 'ST-SHA-01',
      advisorId: 'Chen Wei',
      orderedFrom: '2026-05-01',
      orderedTo: '2026-07-31',
      etaFrom: '2026-09-01',
      etaTo: '2026-09-30',
      quickFilter: 'overdue' as const,
      page: 4,
      pageSize: 100,
    };

    expect(parseOrderListState(serialiseOrderListState(state))).toEqual(state);
  });

  test('writes repeatable params once per value', () => {
    const query = serialiseOrderListState({
      ...DEFAULT_ORDER_LIST_STATE,
      statuses: ['DRAFT', 'LOCKED'],
    });

    expect(new URLSearchParams(query).getAll('statuses')).toEqual(['DRAFT', 'LOCKED']);
  });
});

describe('applyPatch', () => {
  test('resets to page 1 when a filter changes', () => {
    const state = { ...DEFAULT_ORDER_LIST_STATE, page: 4 };
    expect(applyPatch(state, { statuses: ['DRAFT'] }).page).toBe(1);
  });

  test('resets to page 1 when the page size changes', () => {
    const state = { ...DEFAULT_ORDER_LIST_STATE, page: 4 };
    const next = applyPatch(state, { pageSize: 100 });
    expect(next.page).toBe(1);
    expect(next.pageSize).toBe(100);
  });

  test('keeps the requested page when paginating', () => {
    const state = { ...DEFAULT_ORDER_LIST_STATE, page: 2 };
    expect(applyPatch(state, { page: 5 }).page).toBe(5);
  });

  test('does not mutate the input state', () => {
    const state = { ...DEFAULT_ORDER_LIST_STATE, page: 2 };
    applyPatch(state, { orderNo: 'SO-1' });
    expect(state.page).toBe(2);
    expect(state.orderNo).toBe('');
  });
});

describe('active filter detection', () => {
  test('pagination and quick filters do not count as filters', () => {
    const state = {
      ...DEFAULT_ORDER_LIST_STATE,
      page: 3,
      pageSize: 100,
      quickFilter: 'mine' as const,
    };
    expect(hasActiveFilters(state)).toBe(false);
    expect(countActiveFilters(state)).toBe(0);
  });

  test('counts each populated field once, arrays included', () => {
    const state = {
      ...DEFAULT_ORDER_LIST_STATE,
      orderNo: 'SO-1',
      statuses: ['DRAFT', 'LOCKED'],
      etaFrom: '2026-09-01',
    };
    expect(hasActiveFilters(state)).toBe(true);
    expect(countActiveFilters(state)).toBe(3);
  });
});

describe('appointment drill-through state (WI-002 3.1)', () => {
  test('a known appointment code is read from and written to the query string', () => {
    const state = parseOrderListState('appointment=at_risk_or_overdue');
    expect(state.appointment).toBe('at_risk_or_overdue');
    expect(serialiseOrderListState(state)).toBe('appointment=at_risk_or_overdue');
  });

  test('an unknown appointment code is dropped rather than sent to the server', () => {
    expect(parseOrderListState('appointment=bogus').appointment).toBe('');
  });

  test('an appointment filter counts as an active filter', () => {
    expect(hasActiveFilters(parseOrderListState('appointment=unnotified'))).toBe(true);
    expect(countActiveFilters(parseOrderListState('appointment=confirmed'))).toBe(1);
  });

  test('the default state carries no appointment', () => {
    expect(DEFAULT_ORDER_LIST_STATE.appointment).toBe('');
  });
});

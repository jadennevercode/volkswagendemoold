import { describe, expect, test } from 'vitest';
import {
  deliverySignal,
  isDeliveryDateLocked,
  isOverdue,
  isStoreFilterLocked,
} from './orderRules';

const TODAY = new Date(2026, 8, 12); // 12 Sep 2026, local calendar day

describe('deliverySignal', () => {
  test('flags a past date on an undelivered order as overdue', () => {
    const signal = deliverySignal('2026-09-08', 'IN_TRANSIT', TODAY);
    expect(signal.tone).toBe('overdue');
    expect(signal.days).toBe(-4);
    expect(signal.note).toContain('Overdue by 4 days');
  });

  test('singularises a one-day overdue note', () => {
    expect(deliverySignal('2026-09-11', 'IN_TRANSIT', TODAY).note).toContain('Overdue by 1 day');
  });

  test('never marks a delivered order overdue', () => {
    expect(deliverySignal('2026-09-01', 'DELIVERED', TODAY).tone).toBe('normal');
    expect(deliverySignal('2026-09-01', 'COMPLETED', TODAY).tone).toBe('normal');
    expect(deliverySignal('2026-09-01', 'CANCELLED', TODAY).tone).toBe('normal');
  });

  test('today counts as imminent, not overdue', () => {
    const signal = deliverySignal('2026-09-12', 'READY_FOR_DELIVERY', TODAY);
    expect(signal.tone).toBe('imminent');
    expect(signal.days).toBe(0);
    expect(signal.note).toBe('Estimated delivery is today.');
  });

  test('marks the next three days as imminent', () => {
    expect(deliverySignal('2026-09-15', 'IN_TRANSIT', TODAY).tone).toBe('imminent');
    expect(deliverySignal('2026-09-16', 'IN_TRANSIT', TODAY).tone).toBe('normal');
  });

  test('a far future date is unremarkable and carries no tooltip', () => {
    const signal = deliverySignal('2026-11-30', 'IN_PRODUCTION', TODAY);
    expect(signal.tone).toBe('normal');
    expect(signal.note).toBeNull();
  });

  test('a missing date produces no signal at all', () => {
    expect(deliverySignal(null, 'LOCKED', TODAY)).toEqual({ tone: 'none', days: null, note: null });
  });

  test('crosses a month boundary correctly', () => {
    expect(deliverySignal('2026-08-31', 'IN_TRANSIT', TODAY).days).toBe(-12);
  });
});

describe('isOverdue', () => {
  test('agrees with deliverySignal', () => {
    expect(isOverdue('2026-09-08', 'IN_TRANSIT', TODAY)).toBe(true);
    expect(isOverdue('2026-09-08', 'DELIVERED', TODAY)).toBe(false);
    expect(isOverdue('2026-09-20', 'IN_TRANSIT', TODAY)).toBe(false);
    expect(isOverdue(null, 'IN_TRANSIT', TODAY)).toBe(false);
  });
});

describe('isDeliveryDateLocked', () => {
  test('locks only the terminal states (PRD 7.2 R5)', () => {
    expect(isDeliveryDateLocked('DELIVERED')).toBe(true);
    expect(isDeliveryDateLocked('COMPLETED')).toBe(true);
    expect(isDeliveryDateLocked('CANCELLED')).toBe(true);
    expect(isDeliveryDateLocked('IN_TRANSIT')).toBe(false);
    expect(isDeliveryDateLocked('READY_FOR_DELIVERY')).toBe(false);
    expect(isDeliveryDateLocked('DRAFT')).toBe(false);
  });
});

describe('isStoreFilterLocked', () => {
  test('single-store roles cannot pick a store', () => {
    expect(isStoreFilterLocked('DELIVERY_ADVISOR')).toBe(true);
    expect(isStoreFilterLocked('SALES_CONSULTANT')).toBe(true);
    expect(isStoreFilterLocked('CUSTOMER_SERVICE')).toBe(true);
    expect(isStoreFilterLocked('OPERATIONS_SUPERVISOR')).toBe(true);
  });

  test('region-wide and global roles can', () => {
    expect(isStoreFilterLocked('REGIONAL_MANAGER')).toBe(false);
    expect(isStoreFilterLocked('SYSTEM_ADMIN')).toBe(false);
    expect(isStoreFilterLocked(undefined)).toBe(false);
  });
});

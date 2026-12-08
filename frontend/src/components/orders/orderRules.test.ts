import { describe, expect, test } from 'vitest';
import {
  dayDifference,
  deliverySignal,
  isDeliveryDateLocked,
  isStoreFilterLocked,
} from './orderRules';

const AS_OF = '2026-08-03';
const NONE = { overdue: false, atRisk: false };
const OVERDUE = { overdue: true, atRisk: false };
const AT_RISK = { overdue: false, atRisk: true };

describe('dayDifference', () => {
  test('counts whole days on naive ISO dates', () => {
    expect(dayDifference(AS_OF, '2026-08-09')).toBe(6);
    expect(dayDifference(AS_OF, '2026-08-02')).toBe(-1);
  });

  test('crosses month boundaries without the viewer timezone', () => {
    expect(dayDifference('2026-08-31', '2026-09-01')).toBe(1);
  });

  test('returns null for an unparseable date', () => {
    expect(dayDifference('', AS_OF)).toBeNull();
  });
});

describe('deliverySignal (server flags, server business date)', () => {
  test('shows overdue with the day count when the server flags it', () => {
    const signal = deliverySignal('2026-08-01', AS_OF, OVERDUE);
    expect(signal.tone).toBe('overdue');
    expect(signal.days).toBe(-2);
    expect(signal.note).toContain('Overdue by 2 days');
  });

  test('singularises a one-day overdue note', () => {
    expect(deliverySignal('2026-08-02', AS_OF, OVERDUE).note).toContain('Overdue by 1 day.');
  });

  test('shows at risk when the server flags it, not from the date alone', () => {
    const signal = deliverySignal('2026-08-09', AS_OF, AT_RISK);
    expect(signal.tone).toBe('at_risk');
    expect(signal.note).toContain('due in 6 days');
  });

  test('an in-range date the server does not flag (for example, has a window) carries no badge', () => {
    const signal = deliverySignal('2026-08-05', AS_OF, NONE);
    expect(signal.tone).toBe('normal');
    expect(signal.note).toBeNull();
  });

  test('a far-future date is unremarkable and carries no tooltip', () => {
    const signal = deliverySignal('2026-11-30', AS_OF, NONE);
    expect(signal.tone).toBe('normal');
    expect(signal.note).toBeNull();
  });

  test('a missing date produces no signal at all', () => {
    expect(deliverySignal(null, AS_OF, NONE)).toEqual({ tone: 'none', days: null, note: null });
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

/**
 * Order-list derivation rules. Pure functions, no React, so they can be tested
 * directly and reused by both the table and the detail header.
 *
 * WI-002 criteria 7.1 to 7.3: the overdue and at-risk flags come from the server,
 * computed on the server business date (`asOf`). The browser clock is never read.
 */

import type { DeliveryDetailFlags, OrderStatus, RoleCode } from '@/lib/types';
import { DATE_LOCKED_STATUSES } from '@/lib/statusMeta';

export type DeliveryTone = 'overdue' | 'at_risk' | 'normal' | 'none';

export interface DeliverySignal {
  tone: DeliveryTone;
  /** Days from the business date; negative when the date has passed. Null when there is no date. */
  days: number | null;
  /** Sentence for the tooltip; null when there is nothing worth saying. */
  note: string | null;
}

const MS_PER_DAY = 86_400_000;

function parseIsoDate(value: string): number | null {
  const [year, month, day] = value.split('-').map(Number);
  if (!year || !month || !day) return null;
  return Date.UTC(year, month - 1, day);
}

/**
 * Whole days from `fromIso` to `toIso`. Both are naive `YYYY-MM-DD` dates, so the
 * arithmetic is done in UTC and never touches the viewer's timezone.
 */
export function dayDifference(fromIso: string, toIso: string): number | null {
  const from = parseIsoDate(fromIso);
  const to = parseIsoDate(toIso);
  if (from === null || to === null) return null;
  return Math.round((to - from) / MS_PER_DAY);
}

function plural(count: number): string {
  return count === 1 ? 'day' : 'days';
}

/**
 * Turns the server's flags for one order into the badge tone, tooltip and day count.
 * `asOf` is the server business date the flags were computed on.
 */
export function deliverySignal(
  estimatedDeliveryDate: string | null | undefined,
  asOf: string,
  flags: DeliveryDetailFlags,
): DeliverySignal {
  if (!estimatedDeliveryDate) return { tone: 'none', days: null, note: null };
  const days = dayDifference(asOf, estimatedDeliveryDate);

  if (flags.overdue) {
    const overdueBy = Math.abs(days ?? 0);
    return {
      tone: 'overdue',
      days,
      note: `Overdue by ${overdueBy} ${plural(overdueBy)}. The estimated delivery date has passed and the order has not been delivered.`,
    };
  }

  if (flags.atRisk) {
    return {
      tone: 'at_risk',
      days,
      note: `At risk: due in ${days ?? 0} ${plural(days ?? 0)} with no delivery window booked.`,
    };
  }

  return { tone: 'normal', days, note: null };
}

/** PRD Sect. 7.2 R5 - delivered, completed and cancelled orders are date-locked. */
export function isDeliveryDateLocked(orderStatus: OrderStatus): boolean {
  return DATE_LOCKED_STATUSES.includes(orderStatus);
}

/**
 * Roles whose order-list scope is a single store. The server enforces this;
 * the UI mirrors it so the store filter does not offer a choice that the
 * repository layer would silently ignore.
 */
const SINGLE_STORE_ROLES: readonly RoleCode[] = [
  'SALES_CONSULTANT',
  'DELIVERY_ADVISOR',
  'CUSTOMER_SERVICE',
  'OPERATIONS_SUPERVISOR',
];

export function isStoreFilterLocked(role: RoleCode | undefined): boolean {
  return role !== undefined && SINGLE_STORE_ROLES.includes(role);
}

/** Reason copy for the disabled store filter, keyed to the signed-in scope. */
export function storeFilterLockReason(storeName: string, scopeLabel: string): string {
  return `Your data permission is limited to ${storeName} (${scopeLabel}). Store selection is set by your role and cannot be changed here.`;
}

const MONTH_NAMES = [
  'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec',
] as const;

/** `2026-08-03` → `3 Aug 2026`. Read from the server date string, never from the clock. */
export function formatAsOf(asOf: string): string {
  const [year, month, day] = asOf.split('-').map(Number);
  const monthName = month !== undefined ? MONTH_NAMES[month - 1] : undefined;
  if (!year || !day || !monthName) return asOf;
  return `${day} ${monthName} ${year}`;
}

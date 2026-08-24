/**
 * Order-list derivation rules. Pure functions, no React, so they can be tested
 * directly and reused by both the table and the detail header.
 */

import { daysUntil } from '@/lib/format';
import { DATE_LOCKED_STATUSES } from '@/lib/statusMeta';
import type { OrderStatus, RoleCode } from '@/lib/types';

/** An order in one of these states is finished; its ETA is history, not a risk. */
const SETTLED_STATUSES: readonly OrderStatus[] = ['DELIVERED', 'COMPLETED', 'CANCELLED'];

export type DeliveryTone = 'overdue' | 'imminent' | 'normal' | 'none';

export interface DeliverySignal {
  tone: DeliveryTone;
  /** Negative when the date has passed. Null when there is no date. */
  days: number | null;
  /** Sentence for the tooltip; null when there is nothing worth saying. */
  note: string | null;
}

const IMMINENT_WITHIN_DAYS = 3;

/**
 * Classifies an estimated delivery date against today.
 *
 * The date is a naive `YYYY-MM-DD` with no timezone (PRD Sect. 10 P2). Comparing
 * it to the viewer's local calendar day is exactly the approximation V1.0
 * makes everywhere, and the demo keeps that behaviour visible rather than
 * papering over it.
 */
export function deliverySignal(
  estimatedDeliveryDate: string | null | undefined,
  orderStatus: OrderStatus,
  today = new Date(),
): DeliverySignal {
  const days = daysUntil(estimatedDeliveryDate, today);

  if (days === null) return { tone: 'none', days: null, note: null };
  if (SETTLED_STATUSES.includes(orderStatus)) return { tone: 'normal', days, note: null };

  if (days < 0) {
    const overdueBy = Math.abs(days);
    return {
      tone: 'overdue',
      days,
      note: `Overdue by ${overdueBy} ${overdueBy === 1 ? 'day' : 'days'}. The estimated delivery date has passed and the order has not been delivered.`,
    };
  }

  if (days <= IMMINENT_WITHIN_DAYS) {
    return {
      tone: 'imminent',
      days,
      note:
        days === 0
          ? 'Estimated delivery is today.'
          : `Estimated delivery in ${days} ${days === 1 ? 'day' : 'days'}.`,
    };
  }

  return { tone: 'normal', days, note: null };
}

export function isOverdue(
  estimatedDeliveryDate: string | null | undefined,
  orderStatus: OrderStatus,
  today = new Date(),
): boolean {
  return deliverySignal(estimatedDeliveryDate, orderStatus, today).tone === 'overdue';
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

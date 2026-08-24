import type { OrderStatus } from './types';

export type BadgeTone =
  | 'neutral'
  | 'info'
  | 'progress'
  | 'attention'
  | 'success'
  | 'muted-success'
  | 'danger';

interface StatusMeta {
  label: string;
  tone: BadgeTone;
}

/**
 * Status colour is semantic, not decorative: the production chain walks a
 * single blue ramp, terminal-good states go green, terminal-bad goes red, and
 * only the state a human must act on (Ready for Delivery) gets amber.
 */
export const ORDER_STATUS_META: Record<OrderStatus, StatusMeta> = {
  DRAFT: { label: 'Draft', tone: 'neutral' },
  DEPOSITED: { label: 'Deposit Paid', tone: 'info' },
  LOCKED: { label: 'Locked', tone: 'info' },
  IN_PRODUCTION: { label: 'In Production', tone: 'progress' },
  OFF_LINE: { label: 'Off Production Line', tone: 'progress' },
  IN_TRANSIT: { label: 'In Transit', tone: 'progress' },
  READY_FOR_DELIVERY: { label: 'Ready for Delivery', tone: 'attention' },
  DELIVERED: { label: 'Delivered', tone: 'success' },
  COMPLETED: { label: 'Completed', tone: 'muted-success' },
  CANCELLED: { label: 'Cancelled', tone: 'danger' },
};

/**
 * Tone classes use the semantic Tailwind colour names, not `var()` arbitrary
 * values, because only the former accept an alpha modifier — the hairline rings
 * below depend on it.
 */
export const BADGE_TONE_CLASS: Record<BadgeTone, string> = {
  neutral: 'bg-neutral-wash text-ink-muted ring-1 ring-inset ring-line-strong',
  info: 'bg-info-wash text-info ring-1 ring-inset ring-info/20',
  progress: 'bg-progress-wash text-progress ring-1 ring-inset ring-progress/25',
  attention: 'bg-warning-wash text-warning ring-1 ring-inset ring-warning/25',
  success: 'bg-success-wash text-success ring-1 ring-inset ring-success/25',
  'muted-success': 'bg-surface-sunken text-success ring-1 ring-inset ring-line-strong',
  danger: 'bg-danger-wash text-danger ring-1 ring-inset ring-danger/25',
};

export function orderStatusLabel(status: OrderStatus): string {
  return ORDER_STATUS_META[status]?.label ?? status;
}

/** PRD §7.2 R5 — delivered/closed orders are read-only for date edits. */
export const DATE_LOCKED_STATUSES: readonly OrderStatus[] = [
  'DELIVERED',
  'COMPLETED',
  'CANCELLED',
];

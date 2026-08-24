/**
 * Formatting helpers.
 *
 * V1.0-LIMITATION (PRD §10 P1/P2): `estimatedDeliveryDate` is a bare
 * `YYYY-MM-DD` string. It is rendered verbatim — never parsed into a Date and
 * never localised — because doing so would silently invent a timezone the
 * V1.0 data contract does not have. The demo depends on that flaw remaining
 * visible for cross-region orders.
 */

const MONTHS = [
  'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
  'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec',
];

export const EMPTY_PLACEHOLDER = '—';

/** `2026-09-12` → `2026-09-12`. Kept as-is: the ISO form is the contract. */
export function formatDeliveryDate(value: string | null | undefined): string {
  return value ?? EMPTY_PLACEHOLDER;
}

/** `2026-09-12` → `12 Sep 2026`, for prose contexts only. */
export function formatDateLong(value: string | null | undefined): string {
  if (!value) return EMPTY_PLACEHOLDER;
  const [year, month, day] = value.split('-');
  const monthLabel = MONTHS[Number(month) - 1];
  if (!monthLabel) return value;
  return `${Number(day)} ${monthLabel} ${year}`;
}

/** Timestamps are real instants and are safe to render with time. */
export function formatTimestamp(value: string | null | undefined): string {
  if (!value) return EMPTY_PLACEHOLDER;
  const normalised = value.replace('T', ' ');
  return normalised.slice(0, 16);
}

export function formatMoney(
  amount: number | null | undefined,
  currency = 'CNY',
): string {
  if (amount === null || amount === undefined) return EMPTY_PLACEHOLDER;
  const symbol = CURRENCY_SYMBOL[currency] ?? '';
  const body = amount.toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
  return `${symbol}${body}`;
}

const CURRENCY_SYMBOL: Record<string, string> = {
  CNY: '¥',
  EUR: '€',
  SGD: 'S$',
  AUD: 'A$',
};

export function currencySymbol(currency: string): string {
  return CURRENCY_SYMBOL[currency] ?? '';
}

/** Last four digits, for the list column. */
export function phoneTail(masked: string): string {
  return masked.slice(-4);
}

/**
 * Days between today and an ISO date, positive when the date is in the future.
 * Used only for relative hints in the UI, never for storage.
 */
export function daysUntil(isoDate: string | null | undefined, today = new Date()): number | null {
  if (!isoDate) return null;
  const [y, m, d] = isoDate.split('-').map(Number);
  if (!y || !m || !d) return null;
  const target = Date.UTC(y, m - 1, d);
  const base = Date.UTC(today.getFullYear(), today.getMonth(), today.getDate());
  return Math.round((target - base) / 86_400_000);
}

export function pluralise(count: number, singular: string, plural = `${singular}s`): string {
  return count === 1 ? singular : plural;
}

export function classNames(...values: Array<string | false | null | undefined>): string {
  return values.filter(Boolean).join(' ');
}

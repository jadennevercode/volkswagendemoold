import { Button } from '@/components/ui';
import type { AppointmentCode } from '@/lib/types';

/**
 * The visible label for a dashboard drill-through (WI-002 3.1). It names the tile
 * the list was opened from, states the count, and can be cleared in one action.
 */
export const APPOINTMENT_LABELS: Record<AppointmentCode, string> = {
  confirmed: 'Confirmed appointments',
  date_only: 'Date-only bookings',
  at_risk_or_overdue: 'At-risk / overdue',
  unnotified: 'Unnotified reschedules',
};

export function AppointmentFilterLabel({
  value,
  total,
  onClear,
}: {
  value: AppointmentCode;
  total: number;
  onClear: () => void;
}) {
  return (
    <div
      role="status"
      className="flex items-center justify-between gap-3 border-b border-line bg-interactive-wash/40 px-4 py-2"
    >
      <p className="text-body text-ink">
        Filtered by <span className="font-medium">{APPOINTMENT_LABELS[value]}</span>
        <span className="tabular text-ink-muted"> · {total} {total === 1 ? 'order' : 'orders'}</span>
      </p>
      <Button size="sm" variant="ghost" icon="close" onClick={onClear} aria-label="Clear the appointment filter">
        Clear filter
      </Button>
    </div>
  );
}

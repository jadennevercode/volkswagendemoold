import { Icon, Popover, Tooltip, type IconName } from '@/components/ui';
import { PLACEHOLDER_TOOLTIP } from '@/data/navigation';
import { classNames } from '@/lib/format';

/**
 * Notification bell (PRD §4.1) — a real panel over three static messages.
 *
 * The messages are deliberately the kind of traffic a delivery advisor
 * actually receives: an APS reschedule, a PDI completion, a monthly report.
 * Nothing in here navigates; VOMS V1.0 has no per-order notification history
 * (PRD §8), which is exactly the gap V1.1 exists to close.
 */

interface Notice {
  id: string;
  icon: IconName;
  chipClass: string;
  title: string;
  detail: string;
  time: string;
  unread: boolean;
}

const NOTICES: readonly Notice[] = [
  {
    id: 'aps-reschedule',
    icon: 'calendar',
    chipClass: 'bg-[var(--color-warning-wash)] text-[var(--color-warning)]',
    title: 'APS pushed a new delivery date',
    detail: 'SO-2026-000418 · production reschedule moved the estimate to 2026-09-24.',
    time: '12 min ago',
    unread: true,
  },
  {
    id: 'pdi-complete',
    icon: 'check',
    chipClass: 'bg-[var(--color-success-wash)] text-[var(--color-success)]',
    title: 'PDI completed at Shanghai Pudong',
    detail: 'VIN LSVAU2180N2118834 passed inspection and is ready for handover.',
    time: '1 h ago',
    unread: true,
  },
  {
    id: 'monthly-report',
    icon: 'chart',
    chipClass: 'bg-[var(--color-info-wash)] text-[var(--color-info)]',
    title: 'Monthly delivery report is available',
    detail: 'APAC East achievement rate for the August cycle has been published.',
    time: 'Yesterday 08:15',
    unread: true,
  },
];

const UNREAD_COUNT = NOTICES.filter((notice) => notice.unread).length;

export function NotificationBell() {
  return (
    <Popover
      align="end"
      width={368}
      trigger={(props) => (
        <button
          type="button"
          {...props}
          aria-label={`Notifications, ${UNREAD_COUNT} unread`}
          className="relative flex h-8 w-8 items-center justify-center rounded border border-transparent text-ink-muted transition-colors duration-[var(--duration-fast)] hover:border-line hover:bg-surface hover:text-ink aria-expanded:border-line aria-expanded:bg-surface aria-expanded:text-ink"
        >
          <Icon name="bell" size={17} />
          <span className="tabular absolute right-0.5 top-0.5 inline-flex h-[15px] min-w-[15px] items-center justify-center rounded-full bg-danger px-1 text-[10px] font-semibold leading-none text-ink-invert ring-2 ring-canvas">
            {UNREAD_COUNT}
          </span>
        </button>
      )}
    >
      <div>
        <div className="flex items-center justify-between border-b border-line px-3 py-2.5">
          <div>
            <p className="text-body font-medium text-ink">Notifications</p>
            <p className="text-caption text-ink-muted">{UNREAD_COUNT} unread</p>
          </div>
          <Tooltip content={PLACEHOLDER_TOOLTIP} delay={400} placement="top">
            <span aria-disabled="true" className="is-placeholder text-caption text-interactive">
              Mark all as read
            </span>
          </Tooltip>
        </div>

        <ul className="divide-y divide-line">
          {NOTICES.map((notice) => (
            <li key={notice.id} className="flex gap-2.5 px-3 py-2.5">
              <span
                aria-hidden="true"
                className={classNames(
                  'mt-px flex h-6 w-6 shrink-0 items-center justify-center rounded',
                  notice.chipClass,
                )}
              >
                <Icon name={notice.icon} size={13} />
              </span>
              <div className="min-w-0 flex-1">
                <p className="flex items-center gap-1.5 text-body font-medium text-ink">
                  <span className="truncate">{notice.title}</span>
                  {notice.unread ? (
                    <span
                      aria-label="Unread"
                      className="h-1.5 w-1.5 shrink-0 rounded-full bg-interactive"
                    />
                  ) : null}
                </p>
                <p className="mt-0.5 text-caption text-ink-muted">{notice.detail}</p>
                <p className="mt-1 text-micro text-ink-faint">{notice.time}</p>
              </div>
            </li>
          ))}
        </ul>

        <div className="border-t border-line px-3 py-2 text-center">
          <Tooltip content={PLACEHOLDER_TOOLTIP} delay={400} placement="top">
            <span aria-disabled="true" className="is-placeholder text-caption text-interactive">
              View all notifications
            </span>
          </Tooltip>
        </div>
      </div>
    </Popover>
  );
}

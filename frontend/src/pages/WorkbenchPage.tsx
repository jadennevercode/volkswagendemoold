import { Link } from 'react-router-dom';
import { Icon, Tooltip } from '@/components/ui';
import { DeliveryAppointmentDashboard } from '@/components/workbench/DeliveryAppointmentDashboard';
import { PLACEHOLDER_TOOLTIP } from '@/data/navigation';
import { useSession } from '@/hooks/useSession';

/**
 * Workbench — the ◐ module (PRD §4.3).
 *
 * The delivery appointment dashboard is the live content. Chart frames were
 * removed (architecture decision on WI-002): empty frames with no explanation
 * invite the question this page is meant to stop. The page also points the
 * operator at the module that is live.
 */

export function WorkbenchPage() {
  const { session } = useSession();
  const storeName = session?.user.storeName ?? 'your delivery centre';

  return (
    <div className="flex flex-col gap-4">
      <header className="flex items-end justify-between gap-4">
        <div className="min-w-0">
          <h1 className="heading-page">Workbench</h1>
          <p className="mt-0.5 text-caption text-ink-muted">
            Delivery performance overview · {storeName}
          </p>
        </div>

        <Tooltip content={PLACEHOLDER_TOOLTIP} delay={400} placement="bottom">
          <span
            aria-disabled="true"
            className="is-placeholder flex h-8 items-center gap-2 rounded border border-line bg-canvas px-2.5 text-body text-ink"
          >
            August 2026
            <Icon name="chevron-down" size={14} className="text-ink-faint" />
          </span>
        </Tooltip>
      </header>

      <DeliveryAppointmentDashboard />

      <p>
        <Link
          to="/orders"
          className="inline-flex items-center gap-1.5 text-body text-interactive no-underline hover:underline"
        >
          Open Order Management
          <Icon name="chevron-right" size={14} />
        </Link>
      </p>
    </div>
  );
}

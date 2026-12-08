import { Link } from 'react-router-dom';
import { Icon, Tooltip } from '@/components/ui';
import { ChartFrame } from '@/components/workbench/ChartFrame';
import { DeliveryAppointmentDashboard } from '@/components/workbench/DeliveryAppointmentDashboard';
import { PLACEHOLDER_TOOLTIP } from '@/data/navigation';
import { useSession } from '@/hooks/useSession';

/**
 * Workbench — the ◐ module (PRD §4.3).
 *
 * A framed dashboard waiting for data, not a disabled entry: four titled KPI
 * tiles, two correctly proportioned chart frames, and one overlay stating
 * plainly that live data is not connected. The page also does something the
 * PRD only implies — it points the operator at the module that *is* live.
 */

const MONTHS = [
  'Sep', 'Oct', 'Nov', 'Dec', 'Jan', 'Feb',
  'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug',
] as const;

const WEEKS = ['W31', 'W32', 'W33', 'W34', 'W35', 'W36'] as const;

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

      <div className="relative">
        <div className="grid grid-cols-12 gap-4">
          <ChartFrame
            className="col-span-7"
            variant="bar"
            title="Orders and deliveries by month"
            caption="Rolling 12 months · all sales channels"
            legend={['Orders placed', 'Delivered']}
            categories={MONTHS}
          />
          <ChartFrame
            className="col-span-5"
            variant="line"
            title="Delivery achievement rate"
            caption={`Weekly · ${storeName}`}
            legend={['Achievement rate']}
            categories={WEEKS}
          />
        </div>

      </div>

      <aside className="panel flex items-center justify-between gap-6 px-4 py-3">
        <div className="min-w-0">
          <p className="text-body font-medium text-ink">
            Order Management is the live module in this demo
          </p>
          <p className="mt-0.5 text-caption text-ink-muted">
            Search and filter the order book across six delivery centres, open an order, review its
            audit trail, and change a delivery date.
          </p>
        </div>
        <Link
          to="/orders"
          className="inline-flex h-8 shrink-0 items-center gap-2 rounded border border-line-strong bg-canvas px-3 text-body font-medium text-ink no-underline transition-colors duration-[var(--duration-fast)] hover:border-interactive hover:text-interactive"
        >
          Open Order Management
          <Icon name="chevron-right" size={14} />
        </Link>
      </aside>
    </div>
  );
}

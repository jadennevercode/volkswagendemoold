import { Button, Skeleton } from '@/components/ui';
import { formatAsOf } from '@/components/orders/orderRules';
import { AppointmentTile } from '@/components/workbench/AppointmentTile';
import { useDeliveryAppointments } from '@/hooks/useDeliveryAppointments';
import type { DashboardTile } from '@/lib/types';

/** The order of tiles on the page. At-risk / overdue comes first (contract layout note). */
const TILE_ORDER: readonly DashboardTile['key'][] = [
  'at_risk_or_overdue',
  'confirmed',
  'date_only',
  'unnotified',
];

/**
 * Delivery-appointment dashboard for the Workbench (WI-002 R1 to R3).
 *
 * Every number comes from the server for the signed-in viewer, dated by the server
 * business date. Each tile links to the matching order list.
 */
export function DeliveryAppointmentDashboard() {
  const { data, loading, error, refresh } = useDeliveryAppointments();

  if (loading && !data) {
    return (
      <div className="grid grid-cols-4 gap-4" aria-busy="true" aria-label="Loading delivery appointments">
        {[0, 1, 2, 3].map((index) => (
          <div key={index} className="panel px-4 pb-3 pt-3.5">
            <Skeleton width={120} height={12} />
            <div className="mt-3">
              <Skeleton width={82} height={26} />
            </div>
          </div>
        ))}
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="panel flex items-center justify-between gap-4 px-4 py-3">
        <p className="text-body text-ink">The delivery-appointment dashboard could not be loaded. {error}</p>
        <Button variant="primary" icon="refresh" onClick={refresh}>
          Try again
        </Button>
      </div>
    );
  }

  const tiles = TILE_ORDER.map((key) => data.tiles.find((tile) => tile.key === key)).filter(
    (tile): tile is DashboardTile => tile !== undefined,
  );

  return (
    <section aria-labelledby="delivery-appointments-heading" className="flex flex-col gap-3">
      <div className="flex items-baseline justify-between gap-4">
        <h2 id="delivery-appointments-heading" className="heading-section">
          Delivery appointments
        </h2>
        <p className="text-caption text-ink-muted">as of {formatAsOf(data.asOf)}</p>
      </div>

      {data.emptyMessage ? (
        <p className="text-body text-ink-muted">{data.emptyMessage}</p>
      ) : null}

      <div className="grid grid-cols-4 gap-4">
        {tiles.map((tile, index) => (
          <AppointmentTile key={tile.key} tile={tile} emphasis={index === 0} />
        ))}
      </div>
    </section>
  );
}

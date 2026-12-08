import { Link } from 'react-router-dom';
import type { DashboardTile } from '@/lib/types';
import { classNames } from '@/lib/format';

/**
 * One dashboard tile. The whole tile drills through to the order list with the
 * matching appointment filter applied (WI-002 3.1). The at-risk / overdue tile
 * carries its split as a line beneath the count (criterion 1.4).
 */
export function AppointmentTile({
  tile,
  emphasis = false,
}: {
  tile: DashboardTile;
  emphasis?: boolean;
}) {
  const isAtRisk = tile.key === 'at_risk_or_overdue';

  return (
    <Link
      to={`/orders?${tile.drillThrough}`}
      aria-label={`${tile.label}: ${tile.count}. Open the matching orders.`}
      className={classNames(
        'panel group flex flex-col px-4 pb-3 pt-3.5 no-underline transition-colors duration-[var(--duration-fast)]',
        'hover:border-interactive focus-visible:border-interactive',
      )}
    >
      <span className="label-micro">{tile.label}</span>

      <span
        className={classNames(
          'tabular mt-2 leading-none text-ink group-hover:text-interactive',
          emphasis ? 'text-display' : 'text-title',
          isAtRisk && tile.count > 0 && 'text-[var(--color-warning)]',
        )}
      >
        {tile.count}
      </span>

      {isAtRisk ? (
        <span className="tabular mt-1.5 text-caption text-ink-muted">
          {tile.overdue ?? 0} overdue · {tile.atRisk ?? 0} at risk
        </span>
      ) : null}

      {tile.footnote ? (
        <span className="mt-3 border-t border-line pt-2 text-caption text-ink-faint">
          {tile.footnote}
        </span>
      ) : null}
    </Link>
  );
}

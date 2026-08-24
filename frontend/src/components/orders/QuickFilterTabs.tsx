import { useRef, type KeyboardEvent } from 'react';
import { classNames } from '@/lib/format';
import type { QuickFilter } from '@/lib/types';
import { QUICK_FILTERS } from '@/hooks/useUrlState';

/** Shared with the page so the results region can be a real `tabpanel`. */
export const QUICK_FILTER_PANEL_ID = 'order-results';
export const quickFilterTabId = (filter: QuickFilter) => `quick-filter-${filter}`;

/**
 * PRD Sect. 5.1.2 - five saved views with live counts.
 *
 * The counts come back with every list response, so they track the search
 * panel: filter to one model and "Overdue (4)" becomes "Overdue (1)". A tab
 * strip whose numbers never move reads as decoration.
 */

const LABEL: Record<QuickFilter, string> = {
  all: 'All',
  pending_delivery: 'Pending Delivery',
  this_week: 'Delivering This Week',
  overdue: 'Overdue',
  mine: 'Mine',
};

/** Overdue is the only view that carries risk, so it is the only one tinted. */
const ALERT_FILTERS: readonly QuickFilter[] = ['overdue'];

export function QuickFilterTabs({
  value,
  counts,
  loading,
  onChange,
}: {
  value: QuickFilter;
  counts: Record<QuickFilter, number> | undefined;
  loading: boolean;
  onChange: (next: QuickFilter) => void;
}) {
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([]);

  const onKeyDown = (event: KeyboardEvent<HTMLButtonElement>, index: number) => {
    const last = QUICK_FILTERS.length - 1;
    let next: number | null = null;
    if (event.key === 'ArrowRight') next = index === last ? 0 : index + 1;
    else if (event.key === 'ArrowLeft') next = index === 0 ? last : index - 1;
    else if (event.key === 'Home') next = 0;
    else if (event.key === 'End') next = last;
    if (next === null) return;

    event.preventDefault();
    onChange(QUICK_FILTERS[next]);
    tabRefs.current[next]?.focus();
  };

  return (
    <div
      role="tablist"
      aria-label="Saved order views"
      className="flex items-end gap-0.5 border-b border-line"
    >
      {QUICK_FILTERS.map((filter, index) => {
        const selected = filter === value;
        const count = counts?.[filter];
        const isAlert = ALERT_FILTERS.includes(filter) && (count ?? 0) > 0;

        return (
          <button
            key={filter}
            ref={(node) => {
              tabRefs.current[index] = node;
            }}
            id={quickFilterTabId(filter)}
            role="tab"
            type="button"
            aria-selected={selected}
            aria-controls={QUICK_FILTER_PANEL_ID}
            tabIndex={selected ? 0 : -1}
            onKeyDown={(event) => onKeyDown(event, index)}
            onClick={() => onChange(filter)}
            className={classNames(
              'relative -mb-px inline-flex items-center gap-1.5 border-b-2 px-3 py-2 text-body transition-colors duration-[var(--duration-fast)]',
              selected
                ? 'border-interactive font-semibold text-interactive'
                : 'border-transparent text-ink-muted hover:border-line-strong hover:text-ink',
            )}
          >
            {LABEL[filter]}
            <span
              className={classNames(
                'tabular text-caption',
                count === undefined && loading && 'text-ink-faint',
                isAlert && !selected && 'text-danger',
                isAlert && selected && 'text-danger',
                !isAlert && (selected ? 'text-interactive' : 'text-ink-faint'),
              )}
            >
              {count === undefined ? '·' : `(${count})`}
            </span>
          </button>
        );
      })}
    </div>
  );
}

import type { KeyboardEvent } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Button, EmptyState, StatusBadge, TableSkeleton, Tooltip } from '@/components/ui';
import { EMPTY_PLACEHOLDER, classNames, formatDeliveryDate, formatTimestamp, phoneTail } from '@/lib/format';
import type { OrderListRow } from '@/lib/types';
import { ColorSwatch } from './ColorSwatch';
import { deliverySignal } from './orderRules';

/**
 * PRD Sect. 5.1.3 order table.
 *
 * Structure rather than decoration: fixed column widths, a 44px row, 1px
 * separators and no zebra striping. Depth comes from the sticky header sitting
 * on a sunken surface, not from a shadow.
 *
 * The whole row is a navigation target - click, or focus and press Enter - but
 * the order number is still a real anchor so middle-click, copy-link and
 * screen-reader link lists all behave.
 */

interface Column {
  key: string;
  label: string;
  width: number;
  align?: 'right';
}

/**
 * Widths come from PRD Sect. 5.1.3. Three are widened because the PRD sized
 * them for Chinese labels and the UI is English (DEMO-CONTRACT Sect. 1): a
 * 100px status column fits the three glyphs of 「待交付」but wraps "Ready for
 * Delivery" onto two lines and out of the 44px row. Everything else is the
 * documented width verbatim.
 */
const COLUMNS: Column[] = [
  { key: 'orderNo', label: 'Order No.', width: 140 },
  { key: 'customer', label: 'Customer', width: 100 },
  { key: 'model', label: 'Model & Configuration', width: 196 },
  { key: 'status', label: 'Status', width: 132 }, // PRD 100 - English labels
  { key: 'eta', label: 'Estimated Delivery Date', width: 120 },
  // PRD 140. Store names run 30+ characters in English and truncate at any
  // width, so this column donates pixels to the ones English inflated.
  { key: 'store', label: 'Delivery Store', width: 116 },
  { key: 'advisor', label: 'Delivery Advisor', width: 76 },
  { key: 'createdAt', label: 'Ordered At', width: 112 }, // PRD 140 - stacked
  { key: 'actions', label: 'Actions', width: 128 }, // PRD 100 - English labels
];

const SKELETON_WIDTHS = [92, 64, 150, 88, 84, 110, 56, 84, 96];

const HEAD_CELL =
  'sticky top-0 z-sticky border-b border-line bg-surface-sunken px-3 py-0 text-left align-middle ' +
  'text-micro font-semibold uppercase tracking-[0.04em] text-ink-muted';

const CELL = 'border-b border-line px-3 align-middle';

export function OrderTable({
  items,
  asOf,
  loading,
  error,
  hasFilters,
  onReset,
  onAddRemark,
  onRetry,
}: {
  items: OrderListRow[];
  /** Server business date the badges are computed on. */
  asOf: string;
  loading: boolean;
  error: string | null;
  hasFilters: boolean;
  onReset: () => void;
  onAddRemark: (order: OrderListRow) => void;
  onRetry: () => void;
}) {
  const navigate = useNavigate();
  const location = useLocation();

  // The current list query travels with the navigation, so the detail page's back
  // link can return to the same filtered view (WI-002 3.2).
  const openOrder = (orderNo: string) =>
    navigate(`/orders/${orderNo}`, { state: { from: location.search } });

  const onRowKeyDown = (event: KeyboardEvent<HTMLTableRowElement>, orderNo: string) => {
    if (event.key !== 'Enter' && event.key !== ' ') return;
    if (event.target !== event.currentTarget) return; // let inner controls handle it
    event.preventDefault();
    openOrder(orderNo);
  };

  return (
    // The page body never scrolls sideways; the table owns its own overflow.
    <div className="overflow-x-auto">
      <table
        className="w-full table-fixed border-collapse"
        style={{ minWidth: COLUMNS.reduce((total, column) => total + column.width, 0) }}
      >
        <colgroup>
          {COLUMNS.map((column) => (
            <col key={column.key} style={{ width: column.width }} />
          ))}
        </colgroup>

        <thead>
          <tr className="h-9">
            {COLUMNS.map((column) => (
              <th key={column.key} scope="col" className={HEAD_CELL}>
                {column.label}
              </th>
            ))}
          </tr>
        </thead>

        {loading || error || items.length === 0 ? null : (
          <tbody>
            {items.map((item) => {
              const signal = deliverySignal(item.estimatedDeliveryDate, asOf, item);
              return (
                <tr
                  key={item.orderNo}
                  tabIndex={0}
                  aria-label={`Order ${item.orderNo}, ${item.customerName}`}
                  onClick={() => openOrder(item.orderNo)}
                  onKeyDown={(event) => onRowKeyDown(event, item.orderNo)}
                  className={classNames(
                    'h-row-h cursor-pointer bg-canvas transition-colors duration-[var(--duration-instant)]',
                    'hover:bg-interactive-wash/60 focus-visible:bg-interactive-wash',
                  )}
                >
                  <td className={CELL}>
                    <Link
                      to={`/orders/${item.orderNo}`}
                      state={{ from: location.search }}
                      onClick={(event) => event.stopPropagation()}
                      className="tabular text-body font-medium text-interactive underline-offset-2 hover:text-interactive-hover hover:underline"
                    >
                      {item.orderNo}
                    </Link>
                  </td>

                  <td className={CELL}>
                    <span className="block truncate text-body text-ink">{item.customerName}</span>
                    <span className="tabular block text-caption text-ink-faint">
                      ····{phoneTail(item.customerPhoneMasked)}
                    </span>
                  </td>

                  <td className={CELL}>
                    <span className="flex items-center gap-2">
                      <ColorSwatch hex={item.exteriorColorHex} name={item.exteriorColorName} />
                      <span className="min-w-0">
                        <span className="block truncate text-body text-ink">{item.modelName}</span>
                        <span className="block truncate text-caption text-ink-muted">
                          {item.configurationName}
                        </span>
                      </span>
                    </span>
                  </td>

                  <td className={classNames(CELL, 'whitespace-nowrap')}>
                    <StatusBadge status={item.orderStatus} />
                  </td>

                  <td className={CELL}>
                    <DeliveryDateCell
                      value={item.estimatedDeliveryDate}
                      tone={signal.tone}
                      note={signal.note}
                    />
                  </td>

                  <td className={CELL}>
                    <span className="block truncate text-body text-ink-muted" title={item.dealerName}>
                      {item.dealerName}
                    </span>
                  </td>

                  <td className={CELL}>
                    <span className="block truncate text-body text-ink-muted">
                      {item.deliveryAdvisor || EMPTY_PLACEHOLDER}
                    </span>
                  </td>

                  <td className={CELL}>
                    {/* Date leads, clock time sits under it - same two-line
                        rhythm as the customer cell, and it fits 120px. */}
                    <span className="tabular block text-body text-ink-muted">
                      {formatTimestamp(item.createdAt).slice(0, 10)}
                    </span>
                    <span className="tabular block text-caption text-ink-faint">
                      {formatTimestamp(item.createdAt).slice(11)}
                    </span>
                  </td>

                  <td className={classNames(CELL, 'whitespace-nowrap !px-1')}>
                    <span
                      className="flex items-center gap-0.5"
                      onClick={(event) => event.stopPropagation()}
                    >
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => openOrder(item.orderNo)}
                        aria-label={`Open details for ${item.orderNo}`}
                      >
                        Details
                      </Button>
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => onAddRemark(item)}
                        aria-label={`Add a remark to ${item.orderNo}`}
                      >
                        Remark
                      </Button>
                    </span>
                  </td>
                </tr>
              );
            })}
          </tbody>
        )}
      </table>

      {/* Backend already spends 300-600ms; no artificial delay is added here. */}
      {loading ? <TableSkeleton rows={8} columns={SKELETON_WIDTHS} /> : null}

      {!loading && error ? (
        <EmptyState
          icon="alert"
          title="The order list could not be loaded"
          description={error}
          action={
            <Button variant="primary" icon="refresh" onClick={onRetry}>
              Try again
            </Button>
          }
        />
      ) : null}

      {!loading && !error && items.length === 0 ? (
        <EmptyState
          title="No orders match these filters"
          description={
            hasFilters
              ? 'Narrow or clear the search panel to widen the result set.'
              : 'There are no orders in your data scope yet.'
          }
          action={
            hasFilters ? (
              <Button variant="primary" icon="refresh" onClick={onReset}>
                Reset filters
              </Button>
            ) : undefined
          }
        />
      ) : null}
    </div>
  );
}

/**
 * V1.0-LIMITATION (PRD Sect. 10 P1/P2): the value is a naive `YYYY-MM-DD`
 * rendered verbatim. It is never parsed into a `Date` and never localised,
 * because there is no timezone in the contract to localise it against.
 */
function DeliveryDateCell({
  value,
  tone,
  note,
}: {
  value: string | null;
  tone: ReturnType<typeof deliverySignal>['tone'];
  note: string | null;
}) {
  const text = (
    <span
      className={classNames(
        'tabular text-body',
        tone === 'overdue' && 'font-medium text-[var(--color-warning)]',
        tone === 'at_risk' && 'font-medium text-ink',
        (tone === 'normal' || tone === 'none') && 'text-ink-muted',
      )}
    >
      {formatDeliveryDate(value)}
    </span>
  );

  if (!note) return text;

  return (
    <Tooltip content={note} placement="top" delay={250}>
      <span className="inline-flex items-center gap-1.5">
        {tone === 'overdue' || tone === 'at_risk' ? (
          <span
            aria-hidden="true"
            className={classNames(
              'h-1.5 w-1.5 shrink-0 rounded-full',
              tone === 'overdue' ? 'bg-[var(--color-warning)]' : 'bg-interactive',
            )}
          />
        ) : null}
        {text}
      </span>
    </Tooltip>
  );
}

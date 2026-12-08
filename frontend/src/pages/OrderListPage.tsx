import { useState } from 'react';
import { Pagination } from '@/components/ui';
import { AddRemarkDialog } from '@/components/orders/AddRemarkDialog';
import { AppointmentFilterLabel } from '@/components/orders/AppointmentFilterLabel';
import { OrderFilters } from '@/components/orders/OrderFilters';
import { OrderTable } from '@/components/orders/OrderTable';
import { formatAsOf } from '@/components/orders/orderRules';
import {
  QUICK_FILTER_PANEL_ID,
  QuickFilterTabs,
  quickFilterTabId,
} from '@/components/orders/QuickFilterTabs';
import { useOrderList } from '@/hooks/useOrders';
import { useSession } from '@/hooks/useSession';
import { hasActiveFilters, useOrderListUrlState } from '@/hooks/useUrlState';
import type { OrderListRow } from '@/lib/types';

/**
 * Order Management - the only fully implemented module in the demo.
 *
 * Composition, not logic: URL state in, list data out, three panels stacked
 * with deliberately uneven rhythm - a dense search header, a tight tab strip,
 * then the table given the rest of the page.
 */
export function OrderListPage() {
  const { session, dictionaries } = useSession();
  const { state, patch, resetFilters } = useOrderListUrlState();
  const { data, loading, error, refresh } = useOrderList(state);
  const [remarkTarget, setRemarkTarget] = useState<OrderListRow | null>(null);

  const items = data?.items ?? [];
  const total = data?.total ?? 0;
  const counts = data?.quickFilterCounts;
  const filtersActive = hasActiveFilters(state);

  return (
    <div className="flex flex-col gap-4 pb-10">
      <div className="flex items-end justify-between gap-6">
        <div>
          <h1 className="heading-page">Order Management</h1>
          <p className="mt-1 text-body text-ink-muted">
            <CountSummary
              loading={loading}
              total={total}
              pendingDelivery={counts?.pending_delivery}
              overdue={counts?.overdue}
              scopeLabel={session?.user.scopeLabel}
              asOf={data?.asOf}
            />
          </p>
        </div>
      </div>

      <OrderFilters
        state={state}
        dictionaries={dictionaries}
        user={session?.user}
        permissions={session?.permissions}
        onChange={patch}
        onReset={resetFilters}
        onSearch={refresh}
      />

      <section className="panel overflow-hidden">
        {state.appointment ? (
          <AppointmentFilterLabel
            value={state.appointment}
            total={total}
            onClear={() => patch({ appointment: '' })}
          />
        ) : null}

        <div className="px-2 pt-1">
          <QuickFilterTabs
            value={state.quickFilter}
            counts={counts}
            loading={loading}
            onChange={(quickFilter) => patch({ quickFilter })}
          />
        </div>

        <div
          id={QUICK_FILTER_PANEL_ID}
          role="tabpanel"
          aria-labelledby={quickFilterTabId(state.quickFilter)}
        >
          <OrderTable
            items={items}
            asOf={data?.asOf ?? ''}
            loading={loading}
            error={error}
            hasFilters={filtersActive}
            onReset={resetFilters}
            onRetry={refresh}
            onAddRemark={setRemarkTarget}
          />

          {!loading && !error && items.length > 0 ? (
            <Pagination
              page={state.page}
              pageSize={state.pageSize}
              total={total}
              onPageChange={(page) => patch({ page })}
              onPageSizeChange={(pageSize) => patch({ pageSize })}
            />
          ) : null}
        </div>
      </section>

      {remarkTarget ? (
        <AddRemarkDialog
          open
          orderNo={remarkTarget.orderNo}
          customerName={remarkTarget.customerName}
          onClose={() => setRemarkTarget(null)}
          onSaved={refresh}
        />
      ) : null}
    </div>
  );
}

/** One line that tells the operator what they are looking at and what hurts. */
function CountSummary({
  loading,
  total,
  pendingDelivery,
  overdue,
  scopeLabel,
  asOf,
}: {
  loading: boolean;
  total: number;
  pendingDelivery: number | undefined;
  overdue: number | undefined;
  scopeLabel: string | undefined;
  asOf: string | undefined;
}) {
  if (loading && total === 0) return <>Loading orders in your scope…</>;

  return (
    <>
      <span className="tabular font-medium text-ink">{total}</span>{' '}
      {total === 1 ? 'order' : 'orders'}
      {scopeLabel ? <> · {scopeLabel.toLowerCase()}</> : null}
      {pendingDelivery !== undefined ? (
        <>
          {' · '}
          <span className="tabular">{pendingDelivery}</span> pending delivery
        </>
      ) : null}
      {overdue ? (
        <>
          {' · '}
          <span className="tabular text-[var(--color-warning)]">{overdue}</span>{' '}
          <span className="text-[var(--color-warning)]">overdue</span>
        </>
      ) : null}
      {asOf ? <> · as of {formatAsOf(asOf)}</> : null}
    </>
  );
}

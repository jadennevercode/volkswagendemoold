import { useEffect, useRef, useState, type KeyboardEvent } from 'react';
import { Link, useLocation, useOutletContext, useParams } from 'react-router-dom';
import { BlockSkeleton, Button, EmptyState, Icon } from '@/components/ui';
import { AddRemarkDialog } from '@/components/orders/AddRemarkDialog';
import { ChangeDeliveryDateDialog } from '@/components/orders/ChangeDeliveryDateDialog';
import { OrderHeader } from '@/components/orders/OrderHeader';
import { AuditTrailTab } from '@/components/orders/tabs/AuditTrailTab';
import { BasicInformationTab } from '@/components/orders/tabs/BasicInformationTab';
import { DeliveryInformationTab } from '@/components/orders/tabs/DeliveryInformationTab';
import { NotificationRecordsTab } from '@/components/orders/tabs/NotificationRecordsTab';
import { PaymentInformationTab } from '@/components/orders/tabs/PaymentInformationTab';
import { VehicleConfigurationTab } from '@/components/orders/tabs/VehicleConfigurationTab';
import { useOrderDetail } from '@/hooks/useOrders';
import { useSession } from '@/hooks/useSession';
import { classNames } from '@/lib/format';

/**
 * The list query the user came from, passed in navigation state by the order table
 * (WI-002 3.2). Anything that is not a string is ignored.
 */
function readBackSearch(state: unknown): string {
  if (typeof state !== 'object' || state === null) return '';
  const from = (state as { from?: unknown }).from;
  return typeof from === 'string' ? from : '';
}

/** Breadcrumb bridge published by the shell through the router outlet. */
interface ShellOutletContext {
  setBreadcrumbLeaf: (leaf: string | null) => void;
}

const TABS = [
  { id: 'basic', label: 'Basic Information' },
  { id: 'vehicle', label: 'Vehicle Configuration' },
  { id: 'payment', label: 'Payment Information' },
  { id: 'delivery', label: 'Delivery Information' },
  { id: 'notifications', label: 'Notification Records' },
  { id: 'audit', label: 'Audit Trail' },
] as const;

type TabId = (typeof TABS)[number]['id'];

export function OrderDetailPage() {
  const { orderNo } = useParams<{ orderNo: string }>();
  const { dictionaries } = useSession();
  const { data, loading, error, refresh, applyDetail } = useOrderDetail(orderNo);
  const location = useLocation();
  const backSearch = readBackSearch(location.state);

  const [activeTab, setActiveTab] = useState<TabId>('basic');
  const [dateDialogOpen, setDateDialogOpen] = useState(false);
  const [remarkDialogOpen, setRemarkDialogOpen] = useState(false);
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([]);

  // The shell owns the breadcrumb; it may not be mounted yet during the
  // parallel build, so the context is read defensively.
  const outlet = useOutletContext<ShellOutletContext | undefined>();
  const setBreadcrumbLeaf = outlet?.setBreadcrumbLeaf;

  useEffect(() => {
    setBreadcrumbLeaf?.(orderNo ?? null);
    return () => setBreadcrumbLeaf?.(null);
  }, [orderNo, setBreadcrumbLeaf]);

  const onTabKeyDown = (event: KeyboardEvent<HTMLButtonElement>, index: number) => {
    const lastIndex = TABS.length - 1;
    let next: number | null = null;

    if (event.key === 'ArrowRight') next = index === lastIndex ? 0 : index + 1;
    else if (event.key === 'ArrowLeft') next = index === 0 ? lastIndex : index - 1;
    else if (event.key === 'Home') next = 0;
    else if (event.key === 'End') next = lastIndex;
    if (next === null) return;

    event.preventDefault();
    setActiveTab(TABS[next].id);
    tabRefs.current[next]?.focus();
  };

  if (loading && !data) {
    return (
      <div className="flex flex-col gap-4 pb-10">
        <div className="panel px-5 py-4">
          <BlockSkeleton lines={2} />
        </div>
        <div className="panel px-5 py-6">
          <BlockSkeleton lines={6} />
        </div>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="panel">
        <EmptyState
          icon="alert"
          title="This order could not be loaded"
          description={error ?? `No order matching ${orderNo} was returned.`}
          action={
            <div className="flex items-center gap-2">
              <Button variant="primary" icon="refresh" onClick={refresh}>
                Try again
              </Button>
              <Link to={{ pathname: '/orders', search: backSearch }}>
                <Button icon="chevron-left">Back to orders</Button>
              </Link>
            </div>
          }
        />
      </div>
    );
  }

  const { order, payments, logs, notifications, trackingNodes, permissions } = data;

  return (
    <div className="flex flex-col gap-4 pb-10">
      <Link
        to={{ pathname: '/orders', search: backSearch }}
        className="inline-flex w-fit items-center gap-1 text-caption text-ink-muted transition-colors hover:text-interactive"
      >
        <Icon name="chevron-left" size={13} />
        Back to Order Management
      </Link>

      <OrderHeader
        order={order}
        canChangeDate={permissions.changeDeliveryDate}
        canAddRemark={permissions.addRemark}
        onChangeDate={() => setDateDialogOpen(true)}
        onAddRemark={() => setRemarkDialogOpen(true)}
      />

      <div>
        <div role="tablist" aria-label="Order detail sections" className="flex gap-1 border-b border-line">
          {TABS.map((tab, index) => {
            const selected = tab.id === activeTab;
            return (
              <button
                key={tab.id}
                ref={(node) => {
                  tabRefs.current[index] = node;
                }}
                id={`order-tab-${tab.id}`}
                role="tab"
                type="button"
                aria-selected={selected}
                aria-controls={`order-panel-${tab.id}`}
                tabIndex={selected ? 0 : -1}
                onClick={() => setActiveTab(tab.id)}
                onKeyDown={(event) => onTabKeyDown(event, index)}
                className={classNames(
                  '-mb-px border-b-2 px-3.5 py-2 text-body transition-colors duration-[var(--duration-fast)]',
                  selected
                    ? 'border-interactive font-semibold text-interactive'
                    : 'border-transparent text-ink-muted hover:border-line-strong hover:text-ink',
                )}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        <div
          id={`order-panel-${activeTab}`}
          role="tabpanel"
          aria-labelledby={`order-tab-${activeTab}`}
          tabIndex={0}
          className="pt-4 focus-visible:outline-none"
        >
          {activeTab === 'basic' ? (
            <BasicInformationTab
              order={order}
              dictionaries={dictionaries}
              canViewFullPhone={permissions.viewFullPhone}
              onPhoneRevealed={refresh}
            />
          ) : null}

          {activeTab === 'vehicle' ? <VehicleConfigurationTab order={order} /> : null}

          {activeTab === 'payment' ? (
            <PaymentInformationTab
              order={order}
              payments={payments}
              dictionaries={dictionaries}
            />
          ) : null}

          {activeTab === 'delivery' ? (
            <DeliveryInformationTab
              order={order}
              trackingNodes={trackingNodes}
              dictionaries={dictionaries}
              canChangeDate={permissions.changeDeliveryDate}
              asOf={data.asOf}
              flags={{ overdue: data.overdue, atRisk: data.atRisk }}
              onChangeDate={() => setDateDialogOpen(true)}
            />
          ) : null}

          {activeTab === 'audit' ? (
            <AuditTrailTab logs={logs} canView={permissions.viewAuditTrail} />
          ) : null}

          {activeTab === 'notifications' ? (
            <NotificationRecordsTab
              records={notifications}
              canView={permissions.viewAuditTrail}
            />
          ) : null}
        </div>
      </div>

      <ChangeDeliveryDateDialog
        open={dateDialogOpen}
        order={order}
        changeReasons={dictionaries?.changeReasons}
        onClose={() => setDateDialogOpen(false)}
        onSaved={applyDetail}
      />

      <AddRemarkDialog
        open={remarkDialogOpen}
        orderNo={order.orderNo}
        customerName={order.customerName}
        onClose={() => setRemarkDialogOpen(false)}
        onSaved={applyDetail}
      />
    </div>
  );
}

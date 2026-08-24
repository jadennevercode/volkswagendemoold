import { Button, StatusBadge, Tooltip } from '@/components/ui';
import { classNames, formatTimestamp } from '@/lib/format';
import type { Order } from '@/lib/types';
import { PlaceholderAction } from './PlaceholderAction';
import { isDeliveryDateLocked } from './orderRules';

/**
 * PRD Sect. 5.2.1 header strip.
 *
 * Identity on the left, actions on the right, one 1px rule underneath. The
 * order number is the largest thing on the page because it is what an operator
 * reads back over the phone.
 */
export function OrderHeader({
  order,
  canChangeDate,
  canAddRemark,
  onChangeDate,
  onAddRemark,
}: {
  order: Order;
  canChangeDate: boolean;
  canAddRemark: boolean;
  onChangeDate: () => void;
  onAddRemark: () => void;
}) {
  const dateLocked = isDeliveryDateLocked(order.orderStatus);
  const changeDisabled = dateLocked || !canChangeDate;

  const changeReason = dateLocked
    ? `This order is ${order.orderStatus === 'CANCELLED' ? 'cancelled' : 'closed'}, so the delivery date is read-only (PRD 7.2 R5).`
    : 'Changing the delivery date is not part of your role permissions.';

  return (
    <header className="panel px-5 py-4">
      <div className="flex items-start justify-between gap-6">
        <div className="min-w-0">
          <div className="flex items-center gap-3">
            <h1 className="tabular text-title-lg font-semibold text-ink">{order.orderNo}</h1>
            <StatusBadge status={order.orderStatus} />
            {order.manualOverride ? (
              <Tooltip
                placement="bottom"
                content="The estimated delivery date was set by hand and takes priority over the APS value until the next nightly sync."
              >
                <span className="inline-flex">
                  <span className="rounded-sharp border border-line-strong px-1.5 py-0.5 text-micro font-semibold uppercase tracking-[0.04em] text-ink-muted">
                    Manual override
                  </span>
                </span>
              </Tooltip>
            ) : null}
          </div>

          <dl className="mt-2.5 flex flex-wrap items-baseline gap-x-6 gap-y-1">
            <HeaderFact label="Customer" value={order.customerName} />
            <HeaderFact
              label="Model"
              value={`${order.modelName} · ${order.configurationName}`}
            />
            <HeaderFact label="Delivery Advisor" value={order.deliveryAdvisor || '—'} />
            <HeaderFact label="Ordered At" value={formatTimestamp(order.createdAt)} mono />
          </dl>
        </div>

        <div className="flex shrink-0 items-center gap-2">
          {changeDisabled ? (
            <Tooltip content={changeReason} placement="bottom">
              <span className="inline-flex">
                <Button icon="calendar" disabled aria-disabled="true">
                  Change Delivery Date
                </Button>
              </span>
            </Tooltip>
          ) : (
            <Button icon="calendar" onClick={onChangeDate}>
              Change Delivery Date
            </Button>
          )}

          {canAddRemark ? (
            <Button icon="pencil" onClick={onAddRemark}>
              Add Remark
            </Button>
          ) : (
            <Tooltip
              content="Adding remarks is not part of your role permissions."
              placement="bottom"
            >
              <span className="inline-flex">
                <Button icon="pencil" disabled aria-disabled="true">
                  Add Remark
                </Button>
              </span>
            </Tooltip>
          )}

          <PlaceholderAction>
            <Button icon="printer" disabled aria-disabled="true">
              Print Order
            </Button>
          </PlaceholderAction>
        </div>
      </div>
    </header>
  );
}

function HeaderFact({
  label,
  value,
  mono = false,
}: {
  label: string;
  value: string;
  mono?: boolean;
}) {
  return (
    <div className="flex items-baseline gap-2">
      <dt className="text-caption text-ink-faint">{label}</dt>
      <dd className={classNames('text-body text-ink', mono && 'tabular')}>{value}</dd>
    </div>
  );
}

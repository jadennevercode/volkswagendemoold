import { Badge, Button, Icon, Tooltip } from '@/components/ui';
import {
  EMPTY_PLACEHOLDER,
  classNames,
  formatDateLong,
  formatDeliveryDate,
  formatTimestamp,
} from '@/lib/format';
import type { Dictionaries, Order, VehicleTrackingNode } from '@/lib/types';
import { DefinitionGrid, DetailPanel, DetailRow, RowNote } from '../DetailPrimitives';
import {
  LOGISTICS_STATUS_LABEL,
  PRODUCTION_STATUS_LABEL,
  TRACKING_NODE_LABEL,
  enumLabel,
  humanise,
} from '../labels';
import { deliverySignal, isDeliveryDateLocked } from '../orderRules';

/**
 * PRD Sect. 5.2.3 "Delivery Information" - the tab the whole demo turns on.
 *
 * Layout follows the field order in the PRD verbatim: estimated delivery date
 * with its [Change] action, VIN, production status, off-line date, logistics
 * status and location, estimated arrival, licence plate city, insurance.
 */
export function DeliveryInformationTab({
  order,
  trackingNodes,
  dictionaries,
  canChangeDate,
  onChangeDate,
}: {
  order: Order;
  trackingNodes: VehicleTrackingNode[];
  dictionaries: Dictionaries | null;
  canChangeDate: boolean;
  onChangeDate: () => void;
}) {
  const locked = isDeliveryDateLocked(order.orderStatus);
  const signal = deliverySignal(order.estimatedDeliveryDate, order.orderStatus);
  const changeDisabled = locked || !canChangeDate;

  const changeDisabledReason = locked
    ? 'The order is delivered, completed or cancelled, so the delivery date is read-only (PRD 7.2 R5).'
    : 'Changing the delivery date is not part of your role permissions.';

  return (
    <div className="flex flex-col gap-4">
      <DetailPanel
        title="Delivery Schedule"
        actions={
          changeDisabled ? (
            <Tooltip content={changeDisabledReason} placement="bottom">
              <span className="inline-flex">
                <Button icon="pencil" disabled aria-disabled="true">
                  Change
                </Button>
              </span>
            </Tooltip>
          ) : (
            <Button icon="pencil" onClick={onChangeDate}>
              Change
            </Button>
          )
        }
      >
        <div className="flex items-start gap-8">
          <div>
            <p className="label-micro">Estimated Delivery Date</p>
            <p
              className={classNames(
                'tabular mt-1 text-display leading-none',
                signal.tone === 'overdue' ? 'text-[var(--color-warning)]' : 'text-ink',
              )}
            >
              {formatDeliveryDate(order.estimatedDeliveryDate)}
            </p>
            <p className="mt-2 text-caption text-ink-muted">
              {order.estimatedDeliveryDate ? formatDateLong(order.estimatedDeliveryDate) : 'Not yet scheduled'}
              {signal.note ? <span className="text-[var(--color-warning)]"> · {signal.note}</span> : null}
            </p>
          </div>

          <div className="flex-1 border-l border-line pl-8">
            <DefinitionGrid columns={1}>
              <DetailRow label="Source">
                {order.manualOverride ? 'Manual override' : 'APS scheduling system'}
                <RowNote>
                  {order.manualOverride
                    ? 'Set by a delivery advisor. The nightly APS sync may overwrite it (PRD 10 P5).'
                    : 'Pushed by APS and refreshed on the nightly full sync.'}
                </RowNote>
              </DetailRow>
              <DetailRow label="Delivery Store">
                {order.dealerName}
                {/*
                  V1.0-LIMITATION (PRD Sect. 10 P2): the store timezone is shown
                  as a plain label and nothing is converted against it. The date
                  above is a naive `YYYY-MM-DD` with no time and no zone in the
                  contract, so a Munich order and a Shanghai order read the same
                  string to every viewer regardless of where they are. This is
                  the flaw V1.1 exists to fix - do not "helpfully" localise it.
                */}
                <span className="ml-2 tabular text-caption font-normal text-ink-faint">
                  {order.dealerCity} · {order.dealerTimezoneLabel}
                </span>
                <RowNote>
                  The date carries no time and no timezone in V1.0; the store zone is shown for
                  context only.
                </RowNote>
              </DetailRow>
              <DetailRow
                label="Actual Delivery"
                mono
                empty={!order.actualDeliveryDate}
              >
                {order.actualDeliveryDate
                  ? formatDeliveryDate(order.actualDeliveryDate)
                  : 'Not yet delivered'}
              </DetailRow>
            </DefinitionGrid>
          </div>
        </div>
      </DetailPanel>

      <div className="grid grid-cols-2 gap-4">
        <DetailPanel title="Vehicle & Production">
          <DefinitionGrid columns={1}>
            <DetailRow label="VIN" mono empty={!order.vin}>
              {order.vin ?? 'Assigned when the vehicle leaves the production line'}
            </DetailRow>
            <DetailRow label="Production Status">
              {enumLabel(dictionaries?.productionStatuses, order.productionStatus, PRODUCTION_STATUS_LABEL)}
            </DetailRow>
            <DetailRow label="Off-Line Date" mono empty={!order.offLineDate}>
              {order.offLineDate ? formatDeliveryDate(order.offLineDate) : 'Not off the line yet'}
            </DetailRow>
          </DefinitionGrid>
        </DetailPanel>

        <DetailPanel title="Logistics">
          <DefinitionGrid columns={1}>
            <DetailRow label="Logistics Status">
              {enumLabel(dictionaries?.logisticsStatuses, order.logisticsStatus, LOGISTICS_STATUS_LABEL)}
            </DetailRow>
            <DetailRow label="Current Location" empty={!order.logisticsLocation}>
              {order.logisticsLocation ?? 'Not in transit'}
            </DetailRow>
            <DetailRow label="Estimated Arrival" mono empty={!order.estimatedArrivalDate}>
              {order.estimatedArrivalDate
                ? formatDeliveryDate(order.estimatedArrivalDate)
                : 'Not scheduled'}
            </DetailRow>
          </DefinitionGrid>
        </DetailPanel>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <DetailPanel title="Registration & Insurance">
          <DefinitionGrid columns={1}>
            <DetailRow label="Licence Plate City">
              {order.licensePlateCity || EMPTY_PLACEHOLDER}
            </DetailRow>
            <DetailRow label="Insurance">
              {order.insuranceFlag ? (
                <span className="inline-flex items-center gap-2">
                  <Badge tone="success">Purchased</Badge>
                  <span className="text-ink-muted">{order.insuranceProvider ?? EMPTY_PLACEHOLDER}</span>
                </span>
              ) : (
                <Badge tone="neutral">Not purchased</Badge>
              )}
            </DetailRow>
          </DefinitionGrid>
        </DetailPanel>

        <DetailPanel title="Tracking Nodes" description={`${trackingNodes.length} recorded`}>
          {trackingNodes.length === 0 ? (
            <p className="field-value-empty">
              No production or logistics events have been reported for this order.
            </p>
          ) : (
            <ol className="relative flex flex-col gap-3 pl-5">
              <span
                aria-hidden="true"
                className="absolute bottom-1.5 left-[5px] top-1.5 w-px bg-line"
              />
              {trackingNodes.map((node) => (
                <li key={node.nodeId} className="relative">
                  <span
                    aria-hidden="true"
                    className="absolute -left-5 top-1.5 flex h-[11px] w-[11px] items-center justify-center rounded-full border-2 border-canvas bg-[var(--color-progress)]"
                  />
                  <p className="text-body text-ink">
                    {TRACKING_NODE_LABEL[node.nodeType] ?? humanise(node.nodeType)}
                  </p>
                  <p className="text-caption text-ink-muted">
                    <span className="tabular">{formatTimestamp(node.occurredAt)}</span>
                    {node.location ? ` · ${node.location}` : ''}
                    <span className="text-ink-faint"> · via {node.source}</span>
                  </p>
                </li>
              ))}
            </ol>
          )}
        </DetailPanel>
      </div>

      {/*
        V1.0-LIMITATION (PRD Sect. 7.2 R6 / Sect. 8): there is no per-order view
        of what the customer was told, because nothing is sent on a date change
        and the Notification Service keeps no order-level record. Stated once,
        factually, where an operator would look for it.
      */}
      <p className="flex items-start gap-2 rounded border border-line bg-surface px-4 py-3 text-caption text-ink-muted">
        <Icon name="info" size={14} className="mt-0.5 shrink-0 text-ink-faint" />
        <span>
          Changing this date does not notify the customer. V1.0 sends notifications only for order
          confirmation and vehicle off-line events, and keeps no order-level record of them.
        </span>
      </p>
    </div>
  );
}

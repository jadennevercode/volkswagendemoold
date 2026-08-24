import { EMPTY_PLACEHOLDER, formatMoney } from '@/lib/format';
import type { Order } from '@/lib/types';
import { ColorField } from '../ColorSwatch';
import { DefinitionGrid, DetailPanel, DetailRow } from '../DetailPrimitives';

/**
 * PRD Sect. 5.2.2 "Vehicle Configuration" - the build sheet.
 *
 * Locked after `LOCKED` (PRD Sect. 7.1), so it is read-only everywhere in V1.0:
 * a configuration change means a new order through Changes & Refunds.
 */
export function VehicleConfigurationTab({ order }: { order: Order }) {
  const optionsTotal = order.optionPackages.reduce((total, item) => total + item.price, 0);

  return (
    <div className="grid grid-cols-2 gap-4">
      <DetailPanel title="Build" description="Locked once the order reaches Locked status.">
        <DefinitionGrid columns={1}>
          <DetailRow label="Model">
            {order.modelName}
            <span className="tabular ml-2 text-caption font-normal text-ink-faint">
              {order.modelCode}
            </span>
          </DetailRow>
          <DetailRow label="Configuration">{order.configurationName}</DetailRow>
          <DetailRow label="Exterior Colour">
            <ColorField hex={order.exteriorColorHex} name={order.exteriorColor} />
          </DetailRow>
          <DetailRow label="Interior Colour">
            <ColorField hex={order.interiorColorHex} name={order.interiorColor} />
          </DetailRow>
          <DetailRow label="Wheels">{order.wheelOption || EMPTY_PLACEHOLDER}</DetailRow>
        </DefinitionGrid>
      </DetailPanel>

      <DetailPanel title="Pricing">
        <DefinitionGrid columns={1}>
          <DetailRow label="List Price" mono>
            {formatMoney(order.listPrice, order.currency)}
          </DetailRow>
          <DetailRow label="Options" mono>
            {formatMoney(optionsTotal, order.currency)}
          </DetailRow>
          <DetailRow label="Discount" mono>
            <span className={order.discountAmount > 0 ? 'text-[var(--color-success)]' : undefined}>
              {order.discountAmount > 0 ? '−' : ''}
              {formatMoney(order.discountAmount, order.currency)}
            </span>
          </DetailRow>
        </DefinitionGrid>

        <div className="mt-4 flex items-baseline justify-between border-t border-line-strong pt-3">
          <span className="text-body font-medium text-ink">Total Price</span>
          <span className="money text-title-lg text-ink">
            {formatMoney(order.totalPrice, order.currency)}
          </span>
        </div>
      </DetailPanel>

      <DetailPanel
        title="Option Packages"
        description={`${order.optionPackages.length} selected`}
        className="col-span-2"
      >
        {order.optionPackages.length === 0 ? (
          <p className="field-value-empty">No option packages were selected on this order.</p>
        ) : (
          <ul className="divide-y divide-line">
            {order.optionPackages.map((option) => (
              <li key={option.code} className="flex items-center gap-4 py-2.5 first:pt-0 last:pb-0">
                <span className="tabular w-[120px] shrink-0 text-caption text-ink-faint">
                  {option.code}
                </span>
                <span className="min-w-0 flex-1 truncate text-body text-ink">{option.name}</span>
                <span className="money text-body text-ink">
                  {formatMoney(option.price, order.currency)}
                </span>
              </li>
            ))}
          </ul>
        )}
      </DetailPanel>
    </div>
  );
}

import { EMPTY_PLACEHOLDER, formatTimestamp } from '@/lib/format';
import type { Dictionaries, Order } from '@/lib/types';
import { DefinitionGrid, DetailPanel, DetailRow } from '../DetailPrimitives';
import { MaskedPhone } from '../MaskedPhone';
import { ORDER_TYPE_LABEL, SOURCE_CHANNEL_LABEL, enumLabel } from '../labels';

/**
 * PRD Sect. 5.2.2 "Basic Information" - customer, commercial origin and the
 * free-text remark. Read-only; the only interactive element is the audited
 * phone reveal.
 */
export function BasicInformationTab({
  order,
  dictionaries,
  canViewFullPhone,
  onPhoneRevealed,
}: {
  order: Order;
  dictionaries: Dictionaries | null;
  canViewFullPhone: boolean;
  onPhoneRevealed: () => void;
}) {
  return (
    <div className="grid grid-cols-2 gap-4">
      <DetailPanel title="Customer">
        <DefinitionGrid columns={1}>
          <DetailRow label="Name">{order.customerName}</DetailRow>
          <DetailRow label="Customer ID" mono>
            {order.customerId}
          </DetailRow>
          <DetailRow label="Phone">
            <MaskedPhone
              orderNo={order.orderNo}
              masked={order.customerPhoneMasked}
              canReveal={canViewFullPhone}
              onRevealed={onPhoneRevealed}
            />
          </DetailRow>
          <DetailRow label="ID Document">
            {order.customerIdType
              ? (ID_TYPE_LABEL[order.customerIdType] ?? order.customerIdType)
              : EMPTY_PLACEHOLDER}
          </DetailRow>
          <DetailRow label="ID Number" mono>
            {order.customerIdMasked || EMPTY_PLACEHOLDER}
          </DetailRow>
        </DefinitionGrid>
      </DetailPanel>

      <DetailPanel title="Order Origin">
        <DefinitionGrid columns={1}>
          <DetailRow label="Order Type">
            {enumLabel(dictionaries?.orderTypes, order.orderType, ORDER_TYPE_LABEL)}
          </DetailRow>
          <DetailRow label="Source Channel">
            {enumLabel(dictionaries?.sourceChannels, order.sourceChannel, SOURCE_CHANNEL_LABEL)}
          </DetailRow>
          <DetailRow label="Sales Consultant">
            {order.salesConsultant || EMPTY_PLACEHOLDER}
          </DetailRow>
          <DetailRow label="Delivery Advisor">
            {order.deliveryAdvisor || EMPTY_PLACEHOLDER}
          </DetailRow>
          <DetailRow label="Delivery Store">
            {order.dealerName}
            <span className="ml-2 text-caption font-normal text-ink-faint">
              {order.dealerCity} · {order.dealerTimezoneLabel}
            </span>
          </DetailRow>
        </DefinitionGrid>
      </DetailPanel>

      <DetailPanel title="Remark" className="col-span-2">
        {order.remark ? (
          <p className="max-w-[80ch] whitespace-pre-wrap text-body text-ink">{order.remark}</p>
        ) : (
          <p className="field-value-empty">No remark has been recorded on this order.</p>
        )}
        <p className="mt-4 border-t border-line pt-3 text-caption text-ink-faint">
          Created by <span className="text-ink-muted">{order.createdBy}</span> on{' '}
          <span className="tabular text-ink-muted">{formatTimestamp(order.createdAt)}</span> · Last
          updated by <span className="text-ink-muted">{order.updatedBy}</span> on{' '}
          <span className="tabular text-ink-muted">{formatTimestamp(order.updatedAt)}</span>
        </p>
      </DetailPanel>
    </div>
  );
}

/** Not part of the dictionary payload; DEMO-CONTRACT Sect. 2.3 defines these. */
const ID_TYPE_LABEL: Record<string, string> = {
  ID_CARD: 'National ID',
  PASSPORT: 'Passport',
  BUSINESS_LICENSE: 'Business License',
};

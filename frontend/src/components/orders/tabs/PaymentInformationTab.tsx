import { Badge, EmptyState } from '@/components/ui';
import { EMPTY_PLACEHOLDER, classNames, formatMoney, formatTimestamp } from '@/lib/format';
import type { BadgeTone } from '@/lib/statusMeta';
import type { Dictionaries, Order, PaymentRecord } from '@/lib/types';
import { DefinitionGrid, DetailPanel, DetailRow } from '../DetailPrimitives';
import { PAYMENT_METHOD_LABEL, PAYMENT_TYPE_LABEL, enumLabel, humanise } from '../labels';

/**
 * PRD Sect. 5.2.2 "Payment Information" - settlement position plus the
 * transaction ledger. Read-only: money moves in Finance & Payments, not here.
 */
export function PaymentInformationTab({
  order,
  payments,
  dictionaries,
}: {
  order: Order;
  payments: PaymentRecord[];
  dictionaries: Dictionaries | null;
}) {
  const settled = order.balanceAmount <= 0;

  return (
    <div className="flex flex-col gap-4">
      <div className="grid grid-cols-3 gap-4">
        <AmountCard label="Deposit" amount={order.depositAmount} currency={order.currency} />
        <AmountCard label="Paid to Date" amount={order.paidAmount} currency={order.currency} />
        <AmountCard
          label="Outstanding Balance"
          amount={order.balanceAmount}
          currency={order.currency}
          tone={settled ? 'settled' : 'due'}
        />
      </div>

      <DetailPanel title="Terms">
        <DefinitionGrid columns={2}>
          <DetailRow label="Payment Method">
            {enumLabel(dictionaries?.paymentMethods, order.paymentMethod, PAYMENT_METHOD_LABEL)}
          </DetailRow>
          <DetailRow label="Finance Plan">
            {order.financePlanCode ? (
              <span className="tabular">{order.financePlanCode}</span>
            ) : (
              <span className="field-value-empty">Not financed</span>
            )}
          </DetailRow>
          <DetailRow label="Total Price" mono>
            {formatMoney(order.totalPrice, order.currency)}
          </DetailRow>
          <DetailRow label="Currency" mono>
            {order.currency}
          </DetailRow>
        </DefinitionGrid>
      </DetailPanel>

      <DetailPanel title="Payment Records" description={`${payments.length} transactions`}>
        {payments.length === 0 ? (
          <EmptyState
            icon="coin"
            title="No payments recorded"
            description="Nothing has been settled against this order yet."
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-body" style={{ minWidth: 820 }}>
              <thead>
                <tr className="border-b border-line">
                  {['Type', 'Amount', 'Method', 'Paid At', 'Transaction No.', 'Status'].map(
                    (heading) => (
                      <th
                        key={heading}
                        scope="col"
                        className={classNames(
                          'py-2 pr-4 text-left text-micro font-semibold uppercase tracking-[0.04em] text-ink-muted',
                          heading === 'Amount' && 'text-right pr-6',
                        )}
                      >
                        {heading}
                      </th>
                    ),
                  )}
                </tr>
              </thead>
              <tbody>
                {payments.map((payment) => (
                  <tr key={payment.paymentId} className="border-b border-line last:border-b-0">
                    <td className="py-2.5 pr-4 text-ink">
                      {PAYMENT_TYPE_LABEL[payment.paymentType] ?? humanise(payment.paymentType)}
                    </td>
                    <td className="money py-2.5 pr-6 text-right text-ink">
                      {formatMoney(payment.amount, payment.currency)}
                    </td>
                    <td className="py-2.5 pr-4 text-ink-muted">
                      {humanise(payment.method) || EMPTY_PLACEHOLDER}
                    </td>
                    <td className="tabular py-2.5 pr-4 text-ink-muted">
                      {formatTimestamp(payment.paidAt)}
                    </td>
                    <td className="tabular py-2.5 pr-4 text-ink-muted">{payment.transactionNo}</td>
                    <td className="py-2.5">
                      <Badge tone={PAYMENT_STATUS_TONE[payment.status] ?? 'neutral'}>
                        {humanise(payment.status)}
                      </Badge>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </DetailPanel>
    </div>
  );
}

const PAYMENT_STATUS_TONE: Record<string, BadgeTone> = {
  PAID: 'success',
  SUCCESS: 'success',
  SETTLED: 'success',
  PENDING: 'attention',
  FAILED: 'danger',
  REFUNDED: 'neutral',
};

/**
 * Money leads. The label is small and quiet; the figure carries the weight,
 * which is the one place in the product where a large type size is warranted.
 */
function AmountCard({
  label,
  amount,
  currency,
  tone = 'neutral',
}: {
  label: string;
  amount: number;
  currency: string;
  tone?: 'neutral' | 'due' | 'settled';
}) {
  return (
    <div
      className={classNames(
        'rounded-md border bg-canvas px-4 py-3.5',
        tone === 'due' ? 'border-[var(--color-warning)]/35 bg-[var(--color-warning-wash)]' : 'border-line',
      )}
    >
      <p className="label-micro">{label}</p>
      <p
        className={classNames(
          'money mt-1.5 text-title-lg',
          tone === 'due' ? 'text-[var(--color-warning)]' : 'text-ink',
        )}
      >
        {formatMoney(amount, currency)}
      </p>
      {tone === 'settled' ? (
        <p className="mt-0.5 text-caption text-[var(--color-success)]">Fully settled</p>
      ) : null}
      {tone === 'due' ? (
        <p className="mt-0.5 text-caption text-ink-muted">Due before handover</p>
      ) : null}
    </div>
  );
}

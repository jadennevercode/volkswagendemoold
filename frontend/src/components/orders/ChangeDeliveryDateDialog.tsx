import { useEffect, useState } from 'react';
import {
  Button,
  DateInput,
  Field,
  Icon,
  Modal,
  Select,
  TextArea,
  useToast,
} from '@/components/ui';
import { ApiError, api } from '@/lib/apiClient';
import { formatDeliveryDate } from '@/lib/format';
import type { ChangeReason, Dictionaries, Order, OrderDetailResponse } from '@/lib/types';

/**
 * PRD Sect. 5.2.3 / Sect. 7.2 - change the estimated delivery date.
 *
 * Two rules from Sect. 7.2 shape this dialog:
 *
 * - **R4**: a change reason is mandatory. The submit is blocked and the field
 *   shows an error rather than the server rejecting it after the fact.
 * - **R6**: V1.0 sends no customer notification of any kind. The dialog says
 *   so once, quietly, before the operator commits - see the V1.0-LIMITATION
 *   note below.
 *
 * The change is consequential and irreversible from the UI, so it takes a
 * confirmation step inside the dialog (PRD Sect. 5.3). No browser `confirm()`.
 */

interface ChangeDeliveryDateDialogProps {
  open: boolean;
  order: Order;
  changeReasons: Dictionaries['changeReasons'] | undefined;
  onClose: () => void;
  onSaved: (detail: OrderDetailResponse) => void;
}

export function ChangeDeliveryDateDialog({
  open,
  order,
  changeReasons,
  onClose,
  onSaved,
}: ChangeDeliveryDateDialogProps) {
  const toast = useToast();
  const [newDate, setNewDate] = useState('');
  const [reason, setReason] = useState('');
  const [remark, setRemark] = useState('');
  const [errors, setErrors] = useState<{ newDate?: string; reason?: string }>({});
  const [confirming, setConfirming] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!open) return;
    setNewDate(order.estimatedDeliveryDate ?? '');
    setReason('');
    setRemark('');
    setErrors({});
    setConfirming(false);
    setSaving(false);
  }, [open, order.estimatedDeliveryDate]);

  const validate = (): boolean => {
    const next: { newDate?: string; reason?: string } = {};
    if (!newDate) {
      next.newDate = 'Enter the new estimated delivery date.';
    } else if (newDate === order.estimatedDeliveryDate) {
      next.newDate = 'This is already the current estimated delivery date.';
    }
    // PRD Sect. 7.2 R4 - the reason is what makes the audit entry useful.
    if (!reason) next.reason = 'A change reason is required.';
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const review = () => {
    if (!validate()) return;
    setConfirming(true);
  };

  const save = async () => {
    setSaving(true);
    try {
      const detail = await api.changeDeliveryDate(order.orderNo, {
        newDate,
        reason: reason as ChangeReason,
        remark: remark.trim() || undefined,
      });
      onSaved(detail);
      toast.success(
        'Delivery date updated',
        `${order.orderNo} is now estimated for ${formatDeliveryDate(newDate)}.`,
      );
      onClose();
    } catch (cause: unknown) {
      const message =
        cause instanceof ApiError ? cause.message : 'The change could not be saved.';
      toast.error('Delivery date not changed', message);
      setConfirming(false);
    } finally {
      setSaving(false);
    }
  };

  const reasonOptions = (changeReasons ?? []).map((entry) => ({
    value: entry.code,
    label: entry.label,
  }));

  return (
    <Modal
      open={open}
      title="Change Delivery Date"
      description={`Order ${order.orderNo} · ${order.customerName}`}
      onClose={onClose}
      width={520}
      footer={
        confirming ? (
          <>
            <Button onClick={() => setConfirming(false)} disabled={saving}>
              Back
            </Button>
            <Button variant="primary" loading={saving} onClick={() => void save()}>
              Confirm change
            </Button>
          </>
        ) : (
          <>
            <Button onClick={onClose}>Cancel</Button>
            <Button variant="primary" onClick={review}>
              Review change
            </Button>
          </>
        )
      }
    >
      {confirming ? (
        <div className="flex flex-col gap-4">
          <div className="rounded border border-line bg-surface px-4 py-3.5">
            <p className="label-micro mb-2">Estimated delivery date</p>
            <p className="flex items-center gap-3">
              <span className="tabular text-title text-ink-muted line-through">
                {formatDeliveryDate(order.estimatedDeliveryDate)}
              </span>
              <Icon name="chevron-right" size={14} className="text-ink-faint" />
              <span className="tabular text-title font-semibold text-ink">
                {formatDeliveryDate(newDate)}
              </span>
            </p>
          </div>

          <dl className="grid grid-cols-[120px_1fr] gap-x-4 gap-y-1.5">
            <dt className="field-label">Reason</dt>
            <dd className="field-value">
              {reasonOptions.find((option) => option.value === reason)?.label ?? reason}
            </dd>
            <dt className="field-label">Remark</dt>
            <dd className={remark.trim() ? 'field-value' : 'field-value-empty'}>
              {remark.trim() || 'No remark'}
            </dd>
          </dl>

          <p className="text-caption text-ink-muted">
            This change is written to the audit trail against your name and cannot be undone from
            this screen.
          </p>
        </div>
      ) : (
        <div className="flex flex-col gap-4">
          <div className="grid grid-cols-2 gap-4">
            <Field label="Current Date">
              <p className="tabular flex h-8 items-center text-body text-ink-muted">
                {formatDeliveryDate(order.estimatedDeliveryDate)}
              </p>
            </Field>

            <Field label="New Delivery Date" required error={errors.newDate}>
              <DateInput
                value={newDate}
                aria-label="New delivery date"
                onChange={(event) => setNewDate(event.target.value)}
              />
            </Field>
          </div>

          <Field label="Change Reason" required error={errors.reason}>
            <Select
              ariaLabel="Change reason"
              value={reason}
              options={reasonOptions}
              placeholder="Select a reason"
              onChange={setReason}
            />
          </Field>

          <Field label="Remark" hint="Optional. Stored with the audit entry.">
            <TextArea
              rows={3}
              value={remark}
              placeholder="Context for whoever reads this order next"
              onChange={(event) => setRemark(event.target.value)}
            />
          </Field>

          {/*
            V1.0-LIMITATION (PRD Sect. 7.2 R6): saving this change emits no
            notification on any channel. The Notification Service is live but
            is only wired to OrderConfirmed and VehicleOffLine (PRD Sect. 8),
            so nothing reaches the customer. Stated plainly and without alarm -
            the operator needs the fact, not a warning banner.
          */}
          <p className="flex items-start gap-2 border-t border-line pt-3 text-caption text-ink-muted">
            <Icon name="info" size={14} className="mt-0.5 shrink-0 text-ink-faint" />
            <span>The customer is not notified automatically. Contact them directly after saving.</span>
          </p>
        </div>
      )}
    </Modal>
  );
}

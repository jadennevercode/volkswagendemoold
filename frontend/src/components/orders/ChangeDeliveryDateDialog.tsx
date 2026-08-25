import { useEffect, useState } from 'react';
import { Button, Field, Icon, Modal, Select, TextArea, TextInput, useToast } from '@/components/ui';
import { ApiError, api } from '@/lib/apiClient';
import type { ChangeReason, Dictionaries, Order, OrderDetailResponse } from '@/lib/types';

interface ChangeDeliveryDateDialogProps {
  open: boolean;
  order: Order;
  changeReasons: Dictionaries['changeReasons'] | undefined;
  onClose: () => void;
  onSaved: (detail: OrderDetailResponse) => void;
}

const OFFSET_TIMESTAMP = /(?:Z|[+-]\d{2}:\d{2})$/;

export function ChangeDeliveryDateDialog({
  open,
  order,
  changeReasons,
  onClose,
  onSaved,
}: ChangeDeliveryDateDialogProps) {
  const toast = useToast();
  const [startAt, setStartAt] = useState('');
  const [endAt, setEndAt] = useState('');
  const [storeTimezone, setStoreTimezone] = useState('');
  const [changeId, setChangeId] = useState('');
  const [reason, setReason] = useState('');
  const [remark, setRemark] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [confirming, setConfirming] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!open) return;
    setStartAt(order.deliveryWindow?.startAt ?? '');
    setEndAt(order.deliveryWindow?.endAt ?? '');
    setStoreTimezone(order.deliveryWindow?.storeTimezone ?? '');
    setChangeId(crypto.randomUUID());
    setReason('');
    setRemark('');
    setErrors({});
    setConfirming(false);
    setSaving(false);
  }, [open, order.deliveryWindow]);

  const validate = (): boolean => {
    const next: Record<string, string> = {};
    if (!startAt || !OFFSET_TIMESTAMP.test(startAt)) {
      next.startAt = 'Enter an ISO timestamp with an explicit UTC offset.';
    }
    if (!endAt || !OFFSET_TIMESTAMP.test(endAt)) {
      next.endAt = 'Enter an ISO timestamp with an explicit UTC offset.';
    } else if (startAt && Date.parse(endAt) <= Date.parse(startAt)) {
      next.endAt = 'The end must be later than the start.';
    }
    if (!storeTimezone.includes('/')) {
      next.storeTimezone = 'Enter an IANA timezone such as Asia/Shanghai.';
    }
    if (!reason) next.reason = 'A change reason is required.';
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const save = async () => {
    setSaving(true);
    try {
      const detail = await api.changeDeliveryWindow(order.orderNo, {
        startAt,
        endAt,
        storeTimezone,
        source: 'MANUAL',
        changeId,
        reason: reason as ChangeReason,
        remark: remark.trim() || undefined,
      });
      onSaved(detail);
      const sent = detail.notifications.filter((entry) => entry.changeId === changeId).length;
      toast.success(
        'Delivery window updated',
        sent > 0
          ? `The customer notification produced ${sent} channel records.`
          : 'The first delivery window was saved without a change notification.',
      );
      onClose();
    } catch (cause: unknown) {
      toast.error(
        'Delivery window not changed',
        cause instanceof ApiError ? cause.message : 'The change could not be saved.',
      );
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
      title="Change Delivery Window"
      description={`Order ${order.orderNo} · ${order.customerName}`}
      onClose={onClose}
      width={620}
      footer={
        confirming ? (
          <>
            <Button onClick={() => setConfirming(false)} disabled={saving}>Back</Button>
            <Button variant="primary" loading={saving} onClick={() => void save()}>Confirm change</Button>
          </>
        ) : (
          <>
            <Button onClick={onClose}>Cancel</Button>
            <Button variant="primary" onClick={() => validate() && setConfirming(true)}>Review change</Button>
          </>
        )
      }
    >
      {confirming ? (
        <div className="flex flex-col gap-4">
          <div className="rounded border border-line bg-surface px-4 py-3.5">
            <p className="label-micro mb-2">Authoritative delivery window</p>
            <p className="tabular text-body text-ink-muted">
              {order.deliveryWindow
                ? `${order.deliveryWindow.startAt} – ${order.deliveryWindow.endAt}`
                : `${order.estimatedDeliveryDate ?? 'No date'} · time pending`}
            </p>
            <p className="my-2"><Icon name="chevron-right" size={14} className="text-ink-faint" /></p>
            <p className="tabular text-title font-semibold text-ink">{startAt} – {endAt}</p>
            <p className="mt-1 text-caption text-ink-muted">{storeTimezone}</p>
          </div>
          <p className="text-caption text-ink-muted">
            A real change to an existing window produces one idempotent customer-notification trigger.
            First assignment and normalised no-op writes do not notify.
          </p>
        </div>
      ) : (
        <div className="flex flex-col gap-4">
          <div className="grid grid-cols-2 gap-4">
            <Field label="Start with UTC offset" required error={errors.startAt}>
              <TextInput
                value={startAt}
                aria-label="Delivery window start"
                placeholder="2026-09-20T09:00:00+08:00"
                onChange={(event) => setStartAt(event.target.value)}
              />
            </Field>
            <Field label="End with UTC offset" required error={errors.endAt}>
              <TextInput
                value={endAt}
                aria-label="Delivery window end"
                placeholder="2026-09-20T11:00:00+08:00"
                onChange={(event) => setEndAt(event.target.value)}
              />
            </Field>
          </div>
          <Field label="Store IANA timezone" required error={errors.storeTimezone}>
            <TextInput
              value={storeTimezone}
              aria-label="Store IANA timezone"
              placeholder="Asia/Shanghai"
              onChange={(event) => setStoreTimezone(event.target.value)}
            />
          </Field>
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
          <p className="flex items-start gap-2 border-t border-line pt-3 text-caption text-ink-muted">
            <Icon name="info" size={14} className="mt-0.5 shrink-0 text-ink-faint" />
            <span>Manual windows remain authoritative until explicitly released; APS cannot silently overwrite them.</span>
          </p>
        </div>
      )}
    </Modal>
  );
}

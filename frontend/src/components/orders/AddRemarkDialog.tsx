import { useEffect, useState } from 'react';
import { Button, Field, Modal, TextArea, useToast } from '@/components/ui';
import { ApiError, api } from '@/lib/apiClient';
import type { OrderDetailResponse } from '@/lib/types';

const MAX_LENGTH = 500;

/**
 * Adds a remark to an order. Available from both the list row and the detail
 * header, so it takes only an order number and hands the refreshed detail
 * bundle back to whoever opened it.
 *
 * A remark is additive and auditable rather than destructive, so it commits in
 * one step - the confirmation ceremony is reserved for the delivery-date
 * change, where it is earned.
 */
export function AddRemarkDialog({
  open,
  orderNo,
  customerName,
  onClose,
  onSaved,
}: {
  open: boolean;
  orderNo: string;
  customerName?: string;
  onClose: () => void;
  onSaved: (detail: OrderDetailResponse) => void;
}) {
  const toast = useToast();
  const [text, setText] = useState('');
  const [error, setError] = useState<string | undefined>(undefined);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!open) return;
    setText('');
    setError(undefined);
    setSaving(false);
  }, [open, orderNo]);

  const save = async () => {
    const trimmed = text.trim();
    if (!trimmed) {
      setError('Enter the remark before saving.');
      return;
    }

    setSaving(true);
    try {
      const detail = await api.addRemark(orderNo, trimmed);
      onSaved(detail);
      toast.success('Remark added', `Recorded against ${orderNo}.`);
      onClose();
    } catch (cause: unknown) {
      const message = cause instanceof ApiError ? cause.message : 'The remark could not be saved.';
      toast.error('Remark not saved', message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal
      open={open}
      title="Add Remark"
      description={customerName ? `Order ${orderNo} · ${customerName}` : `Order ${orderNo}`}
      onClose={onClose}
      width={480}
      footer={
        <>
          <Button onClick={onClose} disabled={saving}>
            Cancel
          </Button>
          <Button variant="primary" loading={saving} onClick={() => void save()}>
            Save remark
          </Button>
        </>
      }
    >
      <Field
        label="Remark"
        required
        error={error}
        hint={error ? undefined : `${text.length} / ${MAX_LENGTH} characters`}
      >
        <TextArea
          rows={4}
          value={text}
          maxLength={MAX_LENGTH}
          placeholder="What should the next person handling this order know?"
          onChange={(event) => {
            setText(event.target.value);
            if (error) setError(undefined);
          }}
        />
      </Field>
      <p className="mt-3 text-caption text-ink-faint">
        Remarks are written to the audit trail against your name and cannot be edited afterwards.
      </p>
    </Modal>
  );
}

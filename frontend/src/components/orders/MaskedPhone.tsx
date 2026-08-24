import { useState } from 'react';
import { Icon, Tooltip, useToast } from '@/components/ui';
import { ApiError, api } from '@/lib/apiClient';
import { classNames } from '@/lib/format';

/**
 * PRD Sect. 7.3 - the phone number is masked by default (`138****6721`).
 *
 * Revealing it is a server-side audited action: `POST /reveal-phone` writes a
 * `SENSITIVE_FIELD_VIEWED` entry before returning the value. The UI says so
 * plainly rather than hiding it, because "who looked at this customer's
 * number" is exactly the kind of question the audit trail exists to answer.
 *
 * Without the `viewFullPhone` permission the control stays visible but inert,
 * with a tooltip naming the missing right - a hidden control teaches the
 * operator nothing.
 */
export function MaskedPhone({
  orderNo,
  masked,
  canReveal,
  onRevealed,
}: {
  orderNo: string;
  masked: string;
  canReveal: boolean;
  /** Lets the detail page pull the new audit entry into view. */
  onRevealed?: () => void;
}) {
  const toast = useToast();
  const [revealed, setRevealed] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  const reveal = async () => {
    if (pending) return;
    setPending(true);
    try {
      const { phone } = await api.revealPhone(orderNo);
      setRevealed(phone);
      onRevealed?.();
    } catch (cause: unknown) {
      const message =
        cause instanceof ApiError ? cause.message : 'The number could not be retrieved.';
      toast.error('Unable to reveal phone number', message);
    } finally {
      setPending(false);
    }
  };

  const isOpen = revealed !== null;

  const button = (
    <button
      type="button"
      disabled={!canReveal || pending}
      aria-label={isOpen ? 'Hide full phone number' : 'Reveal full phone number'}
      aria-pressed={isOpen}
      onClick={() => (isOpen ? setRevealed(null) : void reveal())}
      className={classNames(
        'rounded p-1 transition-colors duration-[var(--duration-fast)]',
        canReveal
          ? 'text-ink-faint hover:bg-interactive-wash hover:text-interactive'
          : 'cursor-not-allowed text-ink-faint opacity-45',
      )}
    >
      <Icon name={isOpen ? 'eye-off' : 'eye'} size={14} />
    </button>
  );

  return (
    <span className="inline-flex flex-col gap-0.5">
      <span className="inline-flex items-center gap-1">
        <span className="tabular text-body text-ink">{revealed ?? masked}</span>
        {canReveal ? (
          button
        ) : (
          <Tooltip
            placement="top"
            content="Your role does not carry the customer sensitive information permission, so the full number stays masked."
          >
            <span className="inline-flex">{button}</span>
          </Tooltip>
        )}
      </span>
      {isOpen ? (
        <span className="text-caption text-ink-faint">
          Full number shown. This access was recorded in the audit trail.
        </span>
      ) : null}
    </span>
  );
}

import { classNames } from '@/lib/format';
import { BADGE_TONE_CLASS, ORDER_STATUS_META, type BadgeTone } from '@/lib/statusMeta';
import type { OrderStatus } from '@/lib/types';

export function Badge({
  tone = 'neutral',
  children,
  className,
}: {
  tone?: BadgeTone;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <span
      className={classNames(
        'inline-flex h-[22px] items-center rounded-sharp px-2 text-caption font-medium',
        BADGE_TONE_CLASS[tone],
        className,
      )}
    >
      {children}
    </span>
  );
}

export function StatusBadge({ status, className }: { status: OrderStatus; className?: string }) {
  const meta = ORDER_STATUS_META[status];
  return (
    <Badge tone={meta?.tone ?? 'neutral'} className={className}>
      {meta?.label ?? status}
    </Badge>
  );
}

/**
 * Pending-work count on a nav item. Retained on placeholder items on purpose —
 * PRD §4.3 calls this the cheapest signal that the system has real users.
 */
export function CountBadge({ value, muted = false }: { value: number; muted?: boolean }) {
  return (
    <span
      className={classNames(
        'tabular ml-auto inline-flex h-[18px] min-w-[18px] items-center justify-center rounded-full px-1.5 text-micro font-semibold',
        // `muted` sits on the navy sidebar, so it tints with white rather than
        // with the surrounding colour. Opacity modifiers must land on
        // Tailwind's scale (multiples of 5) or they emit no CSS at all.
        muted ? 'bg-white/15 text-white/85' : 'bg-danger text-ink-invert',
      )}
    >
      {value}
    </span>
  );
}

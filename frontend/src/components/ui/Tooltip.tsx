import { useEffect, useId, useRef, useState, type ReactElement, type ReactNode } from 'react';
import { createPortal } from 'react-dom';

type Placement = 'top' | 'right' | 'bottom';

interface TooltipProps {
  content: ReactNode;
  /** PRD §4.3 mandates a 400ms dwell before placeholder tooltips appear. */
  delay?: number;
  placement?: Placement;
  children: ReactElement;
}

/**
 * Hover/focus tooltip rendered in a portal so it escapes the sidebar's
 * overflow clipping. Disabled elements do not fire pointer events, so the
 * trigger wraps rather than clones onto the inert node.
 */
export function Tooltip({ content, delay = 400, placement = 'right', children }: TooltipProps) {
  const [open, setOpen] = useState(false);
  const [coords, setCoords] = useState({ top: 0, left: 0 });
  const anchorRef = useRef<HTMLSpanElement>(null);
  const timerRef = useRef<number | undefined>(undefined);
  const tooltipId = useId();

  useEffect(() => () => window.clearTimeout(timerRef.current), []);

  const show = () => {
    window.clearTimeout(timerRef.current);
    timerRef.current = window.setTimeout(() => {
      // The wrapper is `display: contents` so it never disturbs the parent's
      // layout — but that also means it generates no box of its own and
      // measures as 0×0 at the origin. Measure the real child instead.
      const measured = anchorRef.current?.firstElementChild ?? anchorRef.current;
      const rect = measured?.getBoundingClientRect();
      if (!rect || (rect.width === 0 && rect.height === 0)) return;
      const next =
        placement === 'right'
          ? { top: rect.top + rect.height / 2, left: rect.right + 10 }
          : placement === 'bottom'
            ? { top: rect.bottom + 8, left: rect.left + rect.width / 2 }
            : { top: rect.top - 8, left: rect.left + rect.width / 2 };
      setCoords(next);
      setOpen(true);
    }, delay);
  };

  const hide = () => {
    window.clearTimeout(timerRef.current);
    setOpen(false);
  };

  const transform =
    placement === 'right'
      ? 'translate(0, -50%)'
      : placement === 'bottom'
        ? 'translate(-50%, 0)'
        : 'translate(-50%, -100%)';

  return (
    <>
      <span
        ref={anchorRef}
        onMouseEnter={show}
        onMouseLeave={hide}
        onFocus={show}
        onBlur={hide}
        aria-describedby={open ? tooltipId : undefined}
        className="contents"
      >
        {children}
      </span>
      {open &&
        createPortal(
          <span
            id={tooltipId}
            role="tooltip"
            style={{ top: coords.top, left: coords.left, transform }}
            className="pointer-events-none fixed z-tooltip max-w-[260px] rounded bg-navy px-2.5 py-1.5 text-caption font-normal text-ink-invert shadow-tooltip"
          >
            {content}
          </span>,
          document.body,
        )}
    </>
  );
}

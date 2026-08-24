import {
  cloneElement,
  useEffect,
  useRef,
  useState,
  type ReactElement,
  type ReactNode,
  type RefObject,
} from 'react';

interface PopoverProps {
  /** Trigger must forward `ref` and accept `onClick` / `aria-expanded`. */
  trigger: (props: {
    ref: RefObject<HTMLButtonElement>;
    onClick: () => void;
    'aria-expanded': boolean;
    'aria-haspopup': 'dialog';
  }) => ReactElement;
  children: ReactNode | ((close: () => void) => ReactNode);
  align?: 'start' | 'end';
  width?: number | string;
  className?: string;
}

/**
 * Click-triggered anchored panel used by the store switcher, notification bell,
 * user menu and the filter selects. Closes on outside click and Escape.
 */
export function Popover({ trigger, children, align = 'start', width, className }: PopoverProps) {
  const [open, setOpen] = useState(false);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;

    const onPointerDown = (event: MouseEvent) => {
      const target = event.target as Node;
      if (panelRef.current?.contains(target) || triggerRef.current?.contains(target)) return;
      setOpen(false);
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setOpen(false);
        triggerRef.current?.focus();
      }
    };

    document.addEventListener('mousedown', onPointerDown);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('mousedown', onPointerDown);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [open]);

  const close = () => setOpen(false);

  return (
    <div className="relative">
      {cloneElement(
        trigger({
          ref: triggerRef,
          onClick: () => setOpen((value) => !value),
          'aria-expanded': open,
          'aria-haspopup': 'dialog',
        }),
      )}
      {open ? (
        <div
          ref={panelRef}
          style={{ width }}
          className={[
            'absolute top-[calc(100%+6px)] z-dropdown rounded-md border border-line bg-canvas shadow-popover',
            align === 'end' ? 'right-0' : 'left-0',
            className ?? '',
          ].join(' ')}
        >
          {typeof children === 'function' ? children(close) : children}
        </div>
      ) : null}
    </div>
  );
}

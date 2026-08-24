import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import { createPortal } from 'react-dom';
import { classNames } from '@/lib/format';
import { Icon, type IconName } from './Icon';

type ToastTone = 'success' | 'error' | 'info';

interface ToastItem {
  id: number;
  tone: ToastTone;
  title: string;
  detail?: string;
}

interface ToastApi {
  success: (title: string, detail?: string) => void;
  error: (title: string, detail?: string) => void;
  info: (title: string, detail?: string) => void;
}

const ToastContext = createContext<ToastApi | null>(null);

const TONE_META: Record<ToastTone, { icon: IconName; accent: string; iconColor: string }> = {
  success: { icon: 'check', accent: 'border-l-[var(--color-success)]', iconColor: 'text-[var(--color-success)]' },
  error: { icon: 'alert', accent: 'border-l-[var(--color-danger)]', iconColor: 'text-danger' },
  info: { icon: 'info', accent: 'border-l-interactive', iconColor: 'text-interactive' },
};

const DISMISS_AFTER_MS = 4200;

export function ToastProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<ToastItem[]>([]);
  const nextId = useRef(1);

  const dismiss = useCallback((id: number) => {
    setItems((current) => current.filter((item) => item.id !== id));
  }, []);

  const push = useCallback(
    (tone: ToastTone, title: string, detail?: string) => {
      const id = nextId.current++;
      setItems((current) => [...current, { id, tone, title, detail }]);
      window.setTimeout(() => dismiss(id), DISMISS_AFTER_MS);
    },
    [dismiss],
  );

  const api = useMemo<ToastApi>(
    () => ({
      success: (title, detail) => push('success', title, detail),
      error: (title, detail) => push('error', title, detail),
      info: (title, detail) => push('info', title, detail),
    }),
    [push],
  );

  return (
    <ToastContext.Provider value={api}>
      {children}
      {createPortal(
        <div
          role="status"
          aria-live="polite"
          className="pointer-events-none fixed bottom-6 right-6 z-toast flex w-[340px] flex-col gap-2"
        >
          {items.map((item) => {
            const meta = TONE_META[item.tone];
            return (
              <div
                key={item.id}
                className={classNames(
                  'pointer-events-auto flex items-start gap-2.5 rounded border border-l-[3px] border-line bg-canvas px-3.5 py-3 shadow-popover',
                  meta.accent,
                )}
              >
                <Icon name={meta.icon} size={16} className={classNames('mt-px shrink-0', meta.iconColor)} />
                <div className="min-w-0 flex-1">
                  <p className="text-body font-medium text-ink">{item.title}</p>
                  {item.detail ? <p className="mt-0.5 text-caption text-ink-muted">{item.detail}</p> : null}
                </div>
                <button
                  type="button"
                  onClick={() => dismiss(item.id)}
                  aria-label="Dismiss notification"
                  className="-mr-1 shrink-0 rounded p-0.5 text-ink-faint transition-colors hover:text-ink"
                >
                  <Icon name="close" size={14} />
                </button>
              </div>
            );
          })}
        </div>,
        document.body,
      )}
    </ToastContext.Provider>
  );
}

export function useToast(): ToastApi {
  const context = useContext(ToastContext);
  if (!context) throw new Error('useToast must be used within <ToastProvider>');
  return context;
}

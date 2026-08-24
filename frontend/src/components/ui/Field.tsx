import { forwardRef, useId, type InputHTMLAttributes, type ReactNode, type TextareaHTMLAttributes } from 'react';
import { classNames } from '@/lib/format';

const CONTROL_BASE =
  'h-8 w-full rounded border border-line-strong bg-canvas px-2.5 text-body text-ink placeholder:text-ink-faint ' +
  'transition-colors duration-[var(--duration-fast)] hover:border-[var(--color-border-strong)] ' +
  'focus:border-interactive focus:outline-none focus:ring-2 focus:ring-interactive/25 ' +
  'disabled:cursor-not-allowed disabled:bg-surface disabled:text-ink-faint';

export function Field({
  label,
  htmlFor,
  hint,
  error,
  required,
  children,
  className,
}: {
  label: string;
  htmlFor?: string;
  hint?: string;
  error?: string;
  required?: boolean;
  children: ReactNode;
  className?: string;
}) {
  return (
    <div className={classNames('flex flex-col gap-1', className)}>
      <label htmlFor={htmlFor} className="text-caption font-medium text-ink-muted">
        {label}
        {required ? <span className="ml-0.5 text-danger">*</span> : null}
      </label>
      {children}
      {error ? (
        <p className="text-caption text-danger">{error}</p>
      ) : hint ? (
        <p className="text-caption text-ink-faint">{hint}</p>
      ) : null}
    </div>
  );
}

export const TextInput = forwardRef<HTMLInputElement, InputHTMLAttributes<HTMLInputElement>>(
  function TextInput({ className, ...rest }, ref) {
    return <input ref={ref} type="text" className={classNames(CONTROL_BASE, className)} {...rest} />;
  },
);

export const DateInput = forwardRef<HTMLInputElement, InputHTMLAttributes<HTMLInputElement>>(
  function DateInput({ className, ...rest }, ref) {
    // Naive date only — no time component anywhere in V1.0 (PRD §6.1).
    return (
      <input
        ref={ref}
        type="date"
        className={classNames(CONTROL_BASE, 'tabular', className)}
        {...rest}
      />
    );
  },
);

export const TextArea = forwardRef<HTMLTextAreaElement, TextareaHTMLAttributes<HTMLTextAreaElement>>(
  function TextArea({ className, rows = 3, ...rest }, ref) {
    return (
      <textarea
        ref={ref}
        rows={rows}
        className={classNames(CONTROL_BASE, 'h-auto resize-y py-2 leading-5', className)}
        {...rest}
      />
    );
  },
);

/** Two date inputs bound as a range, used by the order search panel. */
export function DateRangeField({
  label,
  from,
  to,
  onFromChange,
  onToChange,
}: {
  label: string;
  from: string;
  to: string;
  onFromChange: (value: string) => void;
  onToChange: (value: string) => void;
}) {
  const id = useId();
  return (
    <Field label={label} htmlFor={`${id}-from`}>
      <div className="flex items-center gap-1.5">
        <DateInput
          id={`${id}-from`}
          value={from}
          onChange={(event) => onFromChange(event.target.value)}
          aria-label={`${label} from`}
        />
        <span className="shrink-0 text-caption text-ink-faint">to</span>
        <DateInput
          id={`${id}-to`}
          value={to}
          onChange={(event) => onToChange(event.target.value)}
          aria-label={`${label} to`}
        />
      </div>
    </Field>
  );
}

import type { ButtonHTMLAttributes, ReactNode } from 'react';
import { classNames } from '@/lib/format';
import { Icon, type IconName } from './Icon';

type Variant = 'primary' | 'secondary' | 'ghost' | 'danger';
type Size = 'sm' | 'md';

const VARIANT: Record<Variant, string> = {
  primary:
    'bg-interactive text-ink-invert border border-interactive hover:bg-interactive-hover hover:border-interactive-hover active:translate-y-px',
  secondary:
    'bg-canvas text-ink border border-line-strong hover:border-interactive hover:text-interactive active:translate-y-px',
  ghost:
    'bg-transparent text-ink-muted border border-transparent hover:bg-surface-sunken hover:text-ink active:translate-y-px',
  danger:
    'bg-canvas text-danger border border-danger/35 hover:bg-danger-wash active:translate-y-px',
};

const SIZE: Record<Size, string> = {
  sm: 'h-7 px-2.5 text-caption gap-1.5',
  md: 'h-8 px-3 text-body gap-2',
};

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant;
  size?: Size;
  icon?: IconName;
  iconAfter?: IconName;
  loading?: boolean;
  children?: ReactNode;
}

export function Button({
  variant = 'secondary',
  size = 'md',
  icon,
  iconAfter,
  loading = false,
  disabled,
  className,
  children,
  ...rest
}: ButtonProps) {
  const isDisabled = disabled || loading;
  return (
    <button
      type="button"
      disabled={isDisabled}
      aria-busy={loading || undefined}
      className={classNames(
        'inline-flex items-center justify-center whitespace-nowrap rounded font-medium',
        'transition-[background-color,border-color,color,transform] duration-[var(--duration-fast)] ease-out-expo',
        'disabled:pointer-events-none disabled:opacity-45',
        VARIANT[variant],
        SIZE[size],
        className,
      )}
      {...rest}
    >
      {loading ? <Spinner /> : icon ? <Icon name={icon} size={14} /> : null}
      {children}
      {iconAfter ? <Icon name={iconAfter} size={14} /> : null}
    </button>
  );
}

function Spinner() {
  return (
    <svg width={14} height={14} viewBox="0 0 20 20" aria-hidden="true" className="animate-spin">
      <circle cx="10" cy="10" r="7" stroke="currentColor" strokeWidth="2" opacity="0.25" fill="none" />
      <path d="M17 10a7 7 0 00-7-7" stroke="currentColor" strokeWidth="2" strokeLinecap="round" fill="none" />
    </svg>
  );
}

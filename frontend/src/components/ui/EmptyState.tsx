import type { ReactNode } from 'react';
import { Icon, type IconName } from './Icon';

/**
 * Empty states always explain and always offer a way out. PRD §4.3 forbids
 * blank panels and 404s anywhere in the product.
 */
export function EmptyState({
  icon = 'search',
  title,
  description,
  action,
}: {
  icon?: IconName;
  title: string;
  description?: string;
  action?: ReactNode;
}) {
  return (
    <div className="flex flex-col items-center justify-center px-6 py-16 text-center">
      <span className="mb-3 flex h-10 w-10 items-center justify-center rounded-full bg-surface-sunken text-ink-faint">
        <Icon name={icon} size={18} />
      </span>
      <p className="text-body-lg font-medium text-ink">{title}</p>
      {description ? <p className="mt-1 max-w-[380px] text-body text-ink-muted">{description}</p> : null}
      {action ? <div className="mt-4">{action}</div> : null}
    </div>
  );
}

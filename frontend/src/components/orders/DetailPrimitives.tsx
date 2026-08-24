import type { ReactNode } from 'react';
import { classNames } from '@/lib/format';

/**
 * Shared furniture for the detail tabs.
 *
 * The detail surfaces breathe where the search panel is compressed: 20px
 * panel padding, 10px row rhythm, a quiet uppercase panel title. The contrast
 * between the two densities is deliberate - it tells the operator which part
 * of the screen is a control surface and which part is a record.
 */

export function DetailPanel({
  title,
  description,
  actions,
  children,
  className,
}: {
  title: string;
  description?: string;
  actions?: ReactNode;
  children: ReactNode;
  className?: string;
}) {
  return (
    <section className={classNames('panel', className)}>
      <header className="flex items-start justify-between gap-4 border-b border-line px-5 py-3">
        <div>
          <h3 className="label-micro">{title}</h3>
          {description ? <p className="mt-1 text-caption text-ink-muted">{description}</p> : null}
        </div>
        {actions ? <div className="flex shrink-0 items-center gap-2">{actions}</div> : null}
      </header>
      <div className="px-5 py-4">{children}</div>
    </section>
  );
}

export function DefinitionGrid({
  columns = 2,
  children,
}: {
  columns?: 1 | 2;
  children: ReactNode;
}) {
  return (
    <dl
      className={classNames(
        'grid gap-x-8 gap-y-2.5',
        columns === 2 ? 'grid-cols-2' : 'grid-cols-1',
      )}
    >
      {children}
    </dl>
  );
}

export function DetailRow({
  label,
  children,
  mono = false,
  span = false,
  empty = false,
}: {
  label: string;
  children: ReactNode;
  mono?: boolean;
  /** Full-width row inside a two-column grid. */
  span?: boolean;
  /** Renders the value in the faint "nothing recorded" treatment. */
  empty?: boolean;
}) {
  return (
    <div
      className={classNames(
        'grid grid-cols-[150px_minmax(0,1fr)] items-baseline gap-4',
        span && 'col-span-full',
      )}
    >
      <dt className="field-label">{label}</dt>
      <dd className={classNames(empty ? 'field-value-empty' : 'field-value', mono && 'tabular')}>
        {children}
      </dd>
    </div>
  );
}

/** Small caption used where a value needs one line of explanation beneath it. */
export function RowNote({ children }: { children: ReactNode }) {
  return <span className="mt-0.5 block text-caption font-normal text-ink-faint">{children}</span>;
}

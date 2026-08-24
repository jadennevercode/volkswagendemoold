import { Link, useLocation } from 'react-router-dom';
import { Icon } from '@/components/ui';

/**
 * Unmatched route.
 *
 * PRD §4.3 forbids 404 pages, so this is not one: no error code, no broken
 * imagery, no apology. It is a calm in-shell panel that states what the demo
 * workspace contains and hands the operator back to the live module. The
 * sidebar and top bar stay exactly where they were.
 */
export function NotFoundPage() {
  const { pathname } = useLocation();

  return (
    <div className="panel mx-auto mt-8 max-w-[620px] overflow-hidden">
      <div className="flex items-start gap-3.5 px-6 pb-5 pt-6">
        <span
          aria-hidden="true"
          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-interactive-wash text-interactive"
        >
          <Icon name="info" size={18} />
        </span>
        <div className="min-w-0">
          <h1 className="heading-page">This page isn&apos;t part of the demo workspace</h1>
          <p className="mt-1.5 text-body text-ink-muted">
            The VOMS demo implements one live path end to end — Sales Orders → Order Management →
            order detail. The remaining modules are present for structure only.
          </p>
          <p className="mt-3 flex items-center gap-2 text-caption text-ink-faint">
            Requested address
            <span className="tabular rounded-sharp border border-line bg-surface px-1.5 py-0.5 text-ink-muted">
              {pathname}
            </span>
          </p>
        </div>
      </div>

      <div className="flex items-center gap-2 border-t border-line bg-surface px-6 py-3">
        <Link
          to="/orders"
          className="inline-flex h-8 items-center gap-2 rounded border border-interactive bg-interactive px-3 text-body font-medium text-ink-invert no-underline transition-colors duration-[var(--duration-fast)] hover:border-interactive-hover hover:bg-interactive-hover"
        >
          <Icon name="file" size={14} />
          Go to Order Management
        </Link>
        <Link
          to="/workbench"
          className="inline-flex h-8 items-center gap-2 rounded border border-line-strong bg-canvas px-3 text-body font-medium text-ink no-underline transition-colors duration-[var(--duration-fast)] hover:border-interactive hover:text-interactive"
        >
          Open Workbench
        </Link>
      </div>
    </div>
  );
}

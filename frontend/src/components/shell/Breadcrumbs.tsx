/**
 * Breadcrumbs — derived from the route via `breadcrumbsFor()` in
 * `src/data/navigation.ts`, so the trail can never drift from the sidebar.
 *
 * ────────────────────────────────────────────────────────────────────────────
 * PUBLIC API FOR PAGE COMPONENTS (consumed by pages/OrderDetailPage.tsx)
 * ────────────────────────────────────────────────────────────────────────────
 *
 * A page that needs a leaf crumb of its own — an order number, say — calls:
 *
 *     import { useBreadcrumbLeaf } from '@/components/shell/Breadcrumbs';
 *
 *     export function OrderDetailPage() {
 *       const { orderNo } = useParams();
 *       useBreadcrumbLeaf(orderNo);            // null / undefined clears it
 *       ...
 *     }
 *
 * That is the whole contract. Notes:
 *
 *   • No cleanup is required. The leaf is stored together with the pathname
 *     that set it and is ignored the moment the route changes, so a stale
 *     crumb cannot survive a navigation.
 *   • `setBreadcrumbLeaf` is referentially stable, so it is safe in a
 *     dependency array.
 *   • The raw outlet context is also available if a page prefers it:
 *
 *         const { setBreadcrumbLeaf } = useOutletContext<ShellOutletContext>();
 *
 *   • Pass the value you want rendered verbatim (`SO-2026-000123`). Crumbs that
 *     look like an identifier are typeset with `.tabular` automatically.
 */

import { useEffect } from 'react';
import { Link, useLocation, useOutletContext } from 'react-router-dom';
import { Icon } from '@/components/ui';
import { breadcrumbsFor } from '@/data/navigation';
import { classNames } from '@/lib/format';

export interface ShellOutletContext {
  /** Sets the trailing crumb for the current route. `null` clears it. */
  setBreadcrumbLeaf: (label: string | null) => void;
}

export function useBreadcrumbLeaf(label: string | null | undefined): void {
  const { setBreadcrumbLeaf } = useOutletContext<ShellOutletContext>();

  useEffect(() => {
    setBreadcrumbLeaf(label ?? null);
  }, [label, setBreadcrumbLeaf]);
}

const IDENTIFIER = /^[A-Z]{2,4}-[\dA-Z-]+$/;

export function Breadcrumbs({ leaf }: { leaf?: string }) {
  const { pathname } = useLocation();
  const crumbs = breadcrumbsFor(pathname, leaf);

  return (
    <nav aria-label="Breadcrumb" data-testid="breadcrumbs">
      <ol className="flex items-center gap-1.5">
        {crumbs.map((crumb, index) => {
          const isLast = index === crumbs.length - 1;
          return (
            <li key={`${crumb.label}-${index}`} className="flex items-center gap-1.5">
              {index > 0 ? (
                <Icon name="chevron-right" size={12} className="shrink-0 text-ink-faint" />
              ) : null}
              {crumb.path && !isLast ? (
                <Link
                  to={crumb.path}
                  className="rounded text-caption text-ink-muted no-underline transition-colors duration-[var(--duration-fast)] hover:text-interactive"
                >
                  {crumb.label}
                </Link>
              ) : (
                <span
                  aria-current={isLast ? 'page' : undefined}
                  className={classNames(
                    'text-caption',
                    isLast ? 'font-medium text-ink' : 'text-ink-muted',
                    IDENTIFIER.test(crumb.label) && 'tabular',
                  )}
                >
                  {crumb.label}
                </span>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}

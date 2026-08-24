import { useCallback, useMemo, useRef, useState } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { Breadcrumbs, type ShellOutletContext } from '@/components/shell/Breadcrumbs';
import { ShellError, ShellLoading } from '@/components/shell/ShellState';
import { Sidebar } from '@/components/shell/Sidebar';
import { TopBar } from '@/components/shell/TopBar';
import { useSession } from '@/hooks/useSession';
import { useSidebarState } from '@/hooks/useSidebarState';
import { classNames } from '@/lib/format';

/**
 * Application frame: fixed 56px top bar, fixed sidebar, and a scrolling content
 * column that opens with the breadcrumb bar.
 *
 * The sidebar width change is deliberately not animated. Width and margin are
 * layout-bound properties; animating them would both violate the motion budget
 * and make the whole grid reflow for 240ms on every toggle.
 */
export function AppLayout() {
  const sidebar = useSidebarState();
  const { loading, error } = useSession();
  const { pathname } = useLocation();

  // The leaf crumb is stored with the path that produced it, so a crumb set by
  // a detail page cannot leak onto the next route. See Breadcrumbs.tsx for the
  // API contract consumed by page components.
  const pathRef = useRef(pathname);
  pathRef.current = pathname;
  const [leaf, setLeaf] = useState<{ path: string; label: string } | null>(null);

  const setBreadcrumbLeaf = useCallback((label: string | null) => {
    setLeaf(label ? { path: pathRef.current, label } : null);
  }, []);

  const outletContext = useMemo<ShellOutletContext>(
    () => ({ setBreadcrumbLeaf }),
    [setBreadcrumbLeaf],
  );

  const activeLeaf = leaf?.path === pathname ? leaf?.label : undefined;

  return (
    <div className="min-h-screen bg-surface">
      <TopBar collapsed={sidebar.collapsed} onToggleSidebar={sidebar.toggleCollapsed} />
      <Sidebar state={sidebar} />

      <div
        className={classNames(
          'flex min-h-screen flex-col pt-topbar-h',
          sidebar.collapsed ? 'pl-sidebar-collapsed-w' : 'pl-sidebar-w',
        )}
      >
        <div className="sticky top-topbar-h z-sticky flex h-10 shrink-0 items-center border-b border-line bg-canvas px-5">
          <Breadcrumbs leaf={activeLeaf} />
        </div>

        <main className="flex-1 px-5 py-4">
          {loading ? (
            <ShellLoading />
          ) : error ? (
            <ShellError message={error} />
          ) : (
            <Outlet context={outletContext} />
          )}
        </main>
      </div>
    </div>
  );
}

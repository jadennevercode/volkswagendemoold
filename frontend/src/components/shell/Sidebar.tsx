import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { NAVIGATION, type NavModule } from '@/data/navigation';
import type { SidebarState } from '@/hooks/useSidebarState';
import { classNames } from '@/lib/format';
import { NavGroup } from './NavGroup';

/**
 * The whole information architecture, driven entirely by NAVIGATION. Nothing
 * about the twelve modules is written here — add a module to the data file and
 * it appears, with its placeholder semantics intact.
 *
 * Visually this is the one large navy surface in the product: inverted text on
 * `--color-navy`, hairlines in translucent white, one accent rule marking the
 * active route. No gradients.
 */

function ownsPath(module: NavModule, pathname: string): boolean {
  if (module.path && pathname === module.path) return true;
  return module.children.some(
    (child) =>
      child.path !== undefined &&
      (pathname === child.path || pathname.startsWith(`${child.path}/`)),
  );
}

export function Sidebar({ state }: { state: SidebarState }) {
  const { pathname } = useLocation();
  const { collapsed, isExpanded, toggleModule, openModule, expandSidebarWithModule } = state;

  const activeModule = NAVIGATION.find((module) => ownsPath(module, pathname));
  const activeModuleId = activeModule?.id;

  // Deep-linking into an order must reveal where you are in the tree.
  useEffect(() => {
    if (activeModuleId) openModule(activeModuleId);
  }, [activeModuleId, openModule]);

  return (
    <aside
      data-testid="sidebar"
      className={classNames(
        'fixed bottom-0 left-0 top-topbar-h z-sticky flex flex-col border-r border-navy-deep bg-navy',
        collapsed ? 'w-sidebar-collapsed-w' : 'w-sidebar-w',
      )}
    >
      <nav aria-label="Main navigation" className="flex-1 overflow-y-auto overflow-x-hidden py-2">
        <ul>
          {NAVIGATION.map((module) => (
            <NavGroup
              key={module.id}
              module={module}
              collapsed={collapsed}
              expanded={isExpanded(module.id)}
              holdsActiveRoute={module.id === activeModuleId}
              onToggle={toggleModule}
              onExpandFromIconMode={expandSidebarWithModule}
            />
          ))}
        </ul>
      </nav>
    </aside>
  );
}

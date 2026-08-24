import { useId } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { Icon, Tooltip } from '@/components/ui';
import type { NavModule } from '@/data/navigation';
import { classNames } from '@/lib/format';
import { NavFlyout } from './NavFlyout';
import { NavItem } from './NavItem';

/**
 * One top-level module: the header row plus its second-level list.
 *
 * PRD §4.3 — a placeholder module is *not* locked. Its header always expands
 * and collapses its children; only the children themselves are inert. Locking
 * the whole tree is the fastest way to make a demo read as a shell.
 */

interface NavGroupProps {
  module: NavModule;
  collapsed: boolean;
  expanded: boolean;
  /** True when this module owns the current route, directly or via a child. */
  holdsActiveRoute: boolean;
  onToggle: (moduleId: string) => void;
  onExpandFromIconMode: (moduleId: string) => void;
}

const HEADER =
  'relative flex h-9 w-full items-center gap-2.5 pl-3 pr-2.5 text-body transition-colors duration-[var(--duration-fast)]';

function pendingTotal(module: NavModule): number {
  return module.children.reduce((sum, child) => sum + (child.badge ?? 0), 0);
}

function firstLivePath(module: NavModule): string | undefined {
  if (module.path) return module.path;
  return module.children.find((child) => child.status !== 'placeholder' && child.path)?.path;
}

export function NavGroup({
  module,
  collapsed,
  expanded,
  holdsActiveRoute,
  onToggle,
  onExpandFromIconMode,
}: NavGroupProps) {
  const navigate = useNavigate();
  const listId = useId();
  const total = pendingTotal(module);
  const livePath = firstLivePath(module);

  if (collapsed) {
    // Icon mode. Badges survive as a count on the icon — PRD §4.3 treats them
    // as the cheapest signal that real people are using the system.
    const onIconClick = () => {
      if (livePath) {
        navigate(livePath);
        return;
      }
      onExpandFromIconMode(module.id);
    };

    return (
      <li>
        <Tooltip content={<NavFlyout module={module} />} delay={120} placement="right">
          <button
            type="button"
            onClick={onIconClick}
            data-nav-module={module.id}
            aria-label={module.label}
            aria-current={holdsActiveRoute ? 'page' : undefined}
            className={classNames(
              'relative flex h-10 w-full items-center justify-center transition-colors duration-[var(--duration-fast)]',
              holdsActiveRoute
                ? 'bg-white/10 text-ink-invert'
                : 'text-white/55 hover:bg-white/5 hover:text-ink-invert',
            )}
          >
            {holdsActiveRoute ? (
              <span aria-hidden="true" className="absolute inset-y-0 left-0 w-0.5 bg-accent" />
            ) : null}
            <Icon name={module.icon} size={18} />
            {total > 0 ? (
              <span data-badge="rollup" className="tabular absolute right-1.5 top-1.5 inline-flex h-[15px] min-w-[15px] items-center justify-center rounded-full bg-danger px-1 text-[10px] font-semibold leading-none text-ink-invert ring-2 ring-navy">
                {total}
              </span>
            ) : null}
          </button>
        </Tooltip>
      </li>
    );
  }

  // A module that is itself a route and owns no children routes straight away.
  if (module.path && module.children.length === 0) {
    return (
      <li>
        <NavLink
          to={module.path}
          data-nav-module={module.id}
          className={({ isActive }) =>
            classNames(
              HEADER,
              isActive
                ? 'bg-white/10 font-medium text-ink-invert'
                : 'text-white/80 hover:bg-white/5 hover:text-ink-invert',
            )
          }
        >
          {({ isActive }) => (
            <>
              {isActive ? (
                <span aria-hidden="true" className="absolute inset-y-0 left-0 w-0.5 bg-accent" />
              ) : null}
              <Icon
                name={module.icon}
                size={16}
                className={isActive ? 'text-accent' : 'text-white/50'}
              />
              <span className="truncate">{module.label}</span>
            </>
          )}
        </NavLink>
      </li>
    );
  }

  return (
    <li>
      <button
        type="button"
        onClick={() => onToggle(module.id)}
        data-nav-module={module.id}
        aria-expanded={expanded}
        aria-controls={listId}
        className={classNames(
          HEADER,
          holdsActiveRoute
            ? 'font-medium text-ink-invert'
            : 'text-white/80 hover:bg-white/5 hover:text-ink-invert',
        )}
      >
        <Icon
          name={module.icon}
          size={16}
          className={holdsActiveRoute ? 'text-accent' : 'text-white/50'}
        />
        <span className="truncate">{module.label}</span>
        {/* Rolled-up pending work, shown only while the children are hidden. */}
        {!expanded && total > 0 ? (
          <span data-badge="rollup" className="tabular ml-auto inline-flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-danger px-1.5 text-micro font-semibold text-ink-invert">
            {total}
          </span>
        ) : null}
        <Icon
          name="chevron-down"
          size={14}
          className={classNames(
            'shrink-0 text-white/40 transition-transform duration-[var(--duration-fast)] ease-out-expo',
            !expanded && '-rotate-90',
            !expanded && total > 0 ? 'ml-1.5' : 'ml-auto',
          )}
        />
      </button>

      {expanded ? (
        <ul id={listId} className="pb-1">
          {module.children.map((child) => (
            <NavItem key={child.id} item={child} moduleId={module.id} />
          ))}
        </ul>
      ) : null}
    </li>
  );
}

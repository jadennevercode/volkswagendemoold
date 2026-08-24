import { NavLink } from 'react-router-dom';
import { CountBadge, Tooltip } from '@/components/ui';
import { PLACEHOLDER_TOOLTIP, type NavChild } from '@/data/navigation';
import { classNames } from '@/lib/format';

/**
 * A second-level sidebar entry.
 *
 * PRD §4.3 is explicit about the inert case: 45% opacity, `cursor: not-allowed`,
 * a 400ms tooltip, badge retained — and crucially **no anchor and no href**, so
 * there is nothing for a click, a middle-click or a screen reader to follow.
 * That is why the placeholder branch renders a `<span aria-disabled>` rather
 * than a disabled link.
 */

const ROW =
  'relative flex h-8 w-full items-center gap-2 pl-[38px] pr-3 text-body transition-colors duration-[var(--duration-fast)]';

export function NavItem({ item, moduleId }: { item: NavChild; moduleId: string }) {
  if (item.status === 'placeholder' || !item.path) {
    return (
      <li>
        <Tooltip content={PLACEHOLDER_TOOLTIP} delay={400} placement="right">
          <span
            aria-disabled="true"
            data-nav-status="placeholder"
            data-nav-parent={moduleId}
            className={classNames(ROW, 'is-placeholder text-ink-invert')}
          >
            <span className="truncate">{item.label}</span>
            {item.badge === undefined ? null : <CountBadge value={item.badge} />}
          </span>
        </Tooltip>
      </li>
    );
  }

  return (
    <li>
      <NavLink
        to={item.path}
        data-nav-status={item.status}
        data-nav-parent={moduleId}
        className={({ isActive }) =>
          classNames(
            ROW,
            isActive
              ? 'bg-white/10 font-medium text-ink-invert'
              : 'text-white/65 hover:bg-white/5 hover:text-ink-invert',
          )
        }
      >
        {({ isActive }) => (
          <>
            {/* You-are-here rule, flush to the sidebar edge. */}
            {isActive ? (
              <span aria-hidden="true" className="absolute inset-y-0 left-0 w-0.5 bg-accent" />
            ) : null}
            <span className="truncate">{item.label}</span>
            {item.badge === undefined ? null : <CountBadge value={item.badge} />}
          </>
        )}
      </NavLink>
    </li>
  );
}

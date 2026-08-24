import { Link } from 'react-router-dom';
import { Icon, Tooltip } from '@/components/ui';
import { PLACEHOLDER_TOOLTIP } from '@/data/navigation';
import { GlobalSearch } from './GlobalSearch';
import { NotificationBell } from './NotificationBell';
import { StoreSwitcher } from './StoreSwitcher';
import { UserMenu } from './UserMenu';

/**
 * Fixed 56px application bar (PRD §4.1).
 *
 * Left  — real sidebar collapse toggle and the wordmark.
 * Centre— global search placeholder.
 * Right — store switcher, notifications, help, user menu with the role switcher.
 */

interface TopBarProps {
  collapsed: boolean;
  onToggleSidebar: () => void;
}

export function TopBar({ collapsed, onToggleSidebar }: TopBarProps) {
  return (
    <header className="fixed inset-x-0 top-0 z-dropdown flex h-topbar-h items-center gap-4 border-b border-line bg-canvas pl-2 pr-4">
      <div className="flex shrink-0 items-center gap-2.5">
        <button
          type="button"
          onClick={onToggleSidebar}
          aria-pressed={collapsed}
          aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          className="flex h-8 w-8 items-center justify-center rounded border border-transparent text-ink-muted transition-colors duration-[var(--duration-fast)] hover:border-line hover:bg-surface hover:text-ink"
        >
          <Icon name="sidebar" size={17} />
        </button>

        <Wordmark />
      </div>

      <div className="flex flex-1 justify-center">
        <GlobalSearch />
      </div>

      <div className="flex shrink-0 items-center gap-1.5">
        <StoreSwitcher />
        <span aria-hidden="true" className="mx-0.5 h-5 w-px bg-line" />
        <NotificationBell />
        <HelpEntry />
        <span aria-hidden="true" className="mx-0.5 h-5 w-px bg-line" />
        <UserMenu />
      </div>
    </header>
  );
}

function Wordmark() {
  return (
    <Link
      to="/orders"
      className="flex items-center gap-2.5 rounded px-1 py-1 no-underline"
      aria-label="VOMS — Vehicle Order Management"
    >
      <span className="text-[17px] font-semibold leading-none tracking-[-0.02em] text-navy">
        VOMS
      </span>
      <span aria-hidden="true" className="h-4 w-px bg-line-strong" />
      <span className="text-[11px] font-medium uppercase leading-none tracking-[0.06em] text-ink-faint">
        Vehicle Order Management
      </span>
    </Link>
  );
}

function HelpEntry() {
  return (
    <Tooltip content={PLACEHOLDER_TOOLTIP} delay={400} placement="bottom">
      <span
        aria-disabled="true"
        aria-label="Help"
        className="is-placeholder flex h-8 w-8 items-center justify-center rounded text-ink-muted"
      >
        <Icon name="help" size={17} />
      </span>
    </Tooltip>
  );
}

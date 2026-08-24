import { Icon, Popover, Tooltip } from '@/components/ui';
import { PLACEHOLDER_TOOLTIP } from '@/data/navigation';
import { useSession } from '@/hooks/useSession';
import { classNames } from '@/lib/format';

/**
 * User menu, and the one genuinely powerful control in the top bar: the role
 * switcher.
 *
 * Each role is listed with its data scope because the permission model is the
 * point — switching to Regional Manager visibly widens the order list and
 * takes away full phone numbers (DEMO-CONTRACT §2.4). Scope is re-derived
 * server-side; the client only announces who it is.
 */

const INERT_ENTRIES = ['Profile', 'Preferences', 'Sign out'] as const;

function initialsOf(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return '—';
  const first = parts[0]?.[0] ?? '';
  const last = parts.length > 1 ? (parts[parts.length - 1]?.[0] ?? '') : '';
  return `${first}${last}`.toUpperCase();
}

export function UserMenu() {
  const { session, switchRole } = useSession();

  if (!session) {
    return (
      <div className="flex items-center gap-2">
        <span className="skeleton block h-7 w-7 rounded-full" />
        <span className="skeleton block h-4 w-[96px]" />
      </div>
    );
  }

  const { user, availableRoles } = session;

  return (
    <Popover
      align="end"
      width={312}
      trigger={(props) => (
        <button
          type="button"
          {...props}
          className="flex h-9 items-center gap-2 rounded border border-transparent pl-1 pr-1.5 transition-colors duration-[var(--duration-fast)] hover:border-line hover:bg-surface aria-expanded:border-line aria-expanded:bg-surface"
        >
          <span
            aria-hidden="true"
            className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-navy text-[11px] font-semibold tracking-wide text-ink-invert"
          >
            {initialsOf(user.name)}
          </span>
          <span className="text-left leading-tight">
            <span className="block text-caption font-medium text-ink">{user.name}</span>
            <span className="block text-micro normal-case text-ink-muted">{user.roleLabel}</span>
          </span>
          <Icon name="chevron-down" size={14} className="shrink-0 text-ink-faint" />
        </button>
      )}
    >
      {(close) => (
        <div>
          <div className="flex items-start gap-2.5 border-b border-line px-3 py-3">
            <span
              aria-hidden="true"
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-navy text-body font-semibold text-ink-invert"
            >
              {initialsOf(user.name)}
            </span>
            <div className="min-w-0">
              <p className="text-body-lg font-medium text-ink">{user.name}</p>
              <p className="text-caption text-ink-muted">{user.roleLabel}</p>
              <p className="mt-1 text-caption text-ink-faint">{user.storeName}</p>
            </div>
          </div>

          <div className="px-3 pb-1 pt-2.5">
            <p className="label-micro">Switch role</p>
            <p className="mt-0.5 text-caption text-ink-muted">
              Data scope and permissions are re-applied on the server.
            </p>
          </div>

          <ul className="pb-1">
            {availableRoles.map((entry) => {
              const isCurrent = entry.role === user.role;
              return (
                <li key={entry.role}>
                  <button
                    type="button"
                    onClick={() => {
                      if (!isCurrent) switchRole(entry.role);
                      close();
                    }}
                    aria-current={isCurrent ? 'true' : undefined}
                    className={classNames(
                      'flex w-full items-start gap-2 px-3 py-1.5 text-left transition-colors duration-[var(--duration-fast)]',
                      isCurrent ? 'bg-interactive-wash' : 'hover:bg-surface',
                    )}
                  >
                    <Icon
                      name="check"
                      size={14}
                      className={classNames(
                        'mt-1 shrink-0',
                        isCurrent ? 'text-interactive' : 'invisible',
                      )}
                    />
                    <span className="min-w-0 flex-1">
                      <span className="block text-body font-medium text-ink">{entry.label}</span>
                      <span className="block text-caption text-ink-muted">
                        {entry.name} · {entry.scopeLabel}
                      </span>
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>

          <ul className="border-t border-line py-1">
            {INERT_ENTRIES.map((label) => (
              <li key={label}>
                <Tooltip content={PLACEHOLDER_TOOLTIP} delay={400} placement="top">
                  <span
                    aria-disabled="true"
                    className="is-placeholder block px-3 py-1.5 text-body text-ink"
                  >
                    {label}
                  </span>
                </Tooltip>
              </li>
            ))}
          </ul>
        </div>
      )}
    </Popover>
  );
}

import { Icon, Popover, Tooltip } from '@/components/ui';
import { PLACEHOLDER_TOOLTIP } from '@/data/navigation';
import { useSession } from '@/hooks/useSession';
import { classNames } from '@/lib/format';
import type { StoreOption } from '@/lib/types';

/**
 * Store switcher (PRD §4.1). The dropdown is real — it opens, it lists every
 * store in the network with its region and display timezone — but the options
 * are inert, because data scope is enforced server-side from the session role,
 * not chosen in the client.
 */
export function StoreSwitcher() {
  const { session, dictionaries } = useSession();

  if (!session) return <span className="skeleton block h-5 w-[150px]" />;

  // The whole network, not the caller's permitted scope: this control is
  // display-only, and a switcher listing a single store reads as broken.
  // Access is still decided server-side from the session role.
  const stores: StoreOption[] = dictionaries?.networkStores ?? [];
  const currentId = session.user.storeId;

  return (
    <Popover
      align="end"
      width={324}
      trigger={(props) => (
        <button
          type="button"
          {...props}
          className="flex h-8 max-w-[236px] items-center gap-2 rounded border border-transparent pl-2 pr-1.5 text-body text-ink transition-colors duration-[var(--duration-fast)] hover:border-line hover:bg-surface aria-expanded:border-line aria-expanded:bg-surface"
        >
          <span className="truncate font-medium">{session.user.storeName}</span>
          <Icon name="chevron-down" size={14} className="shrink-0 text-ink-faint" />
        </button>
      )}
    >
      <div>
        <div className="border-b border-line px-3 py-2.5">
          <p className="label-micro">Delivery store</p>
          <p className="mt-0.5 text-body font-medium text-ink">{session.user.storeName}</p>
          <p className="text-caption text-ink-muted">
            {session.user.region} · {session.user.storeId}
          </p>
        </div>

        <ul className="max-h-[320px] overflow-y-auto py-1">
          {stores.map((store) => {
            const isCurrent = store.storeId === currentId;
            const row = (
              <span
                aria-disabled={isCurrent ? undefined : true}
                className={classNames(
                  'flex w-full items-start gap-2 px-3 py-1.5',
                  isCurrent ? 'bg-interactive-wash' : 'is-placeholder',
                )}
              >
                <Icon
                  name="check"
                  size={14}
                  className={classNames('mt-1 shrink-0', isCurrent ? 'text-interactive' : 'invisible')}
                />
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-body font-medium text-ink">{store.name}</span>
                  <span className="block text-caption text-ink-muted">
                    {store.region} · {store.city}
                  </span>
                </span>
                <span className="tabular mt-0.5 shrink-0 text-caption text-ink-faint">
                  {store.timezoneLabel}
                </span>
              </span>
            );

            return (
              <li key={store.storeId}>
                {isCurrent ? (
                  row
                ) : (
                  <Tooltip content={PLACEHOLDER_TOOLTIP} delay={400} placement="top">
                    {row}
                  </Tooltip>
                )}
              </li>
            );
          })}
        </ul>

        <p className="border-t border-line px-3 py-2 text-caption text-ink-muted">
          Visible data scope: <span className="text-ink">{session.user.scopeLabel}</span>
        </p>
      </div>
    </Popover>
  );
}

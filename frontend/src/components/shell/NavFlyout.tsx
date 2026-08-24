import { PLACEHOLDER_TOOLTIP, type NavModule } from '@/data/navigation';
import { classNames } from '@/lib/format';

/**
 * Hover flyout shown when the sidebar is collapsed to icons. It restates what
 * the module row would say at full width: the module label, its second-level
 * items and their pending-work badges, so collapsing the sidebar never hides
 * the information architecture.
 *
 * Rendered inside the tooltip portal, which is pointer-events-none. Nothing in
 * here is meant to be clicked — the icon itself carries the click.
 */
export function NavFlyout({ module }: { module: NavModule }) {
  const isPlaceholder = module.status === 'placeholder';

  return (
    <span className="block min-w-[188px]">
      <span className="block text-body font-medium text-ink-invert">{module.label}</span>

      {module.children.length > 0 ? (
        <span className="mt-1.5 block border-t border-white/15 pt-1.5">
          {module.children.map((child) => (
            <span
              key={child.id}
              className={classNames(
                'flex items-center gap-3 py-0.5 text-caption',
                child.status === 'placeholder' ? 'text-white/45' : 'text-ink-invert',
              )}
            >
              <span className="truncate">{child.label}</span>
              {child.badge === undefined ? null : (
                <span className="tabular ml-auto inline-flex h-[15px] min-w-[15px] items-center justify-center rounded-full bg-danger px-1 text-[10px] font-semibold leading-none text-ink-invert">
                  {child.badge}
                </span>
              )}
            </span>
          ))}
        </span>
      ) : null}

      {isPlaceholder ? (
        <span className="mt-1.5 block border-t border-white/15 pt-1.5 text-[11px] leading-4 text-white/55">
          {PLACEHOLDER_TOOLTIP}
        </span>
      ) : null}
    </span>
  );
}

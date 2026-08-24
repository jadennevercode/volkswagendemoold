import { classNames } from '@/lib/format';
import { Icon } from './Icon';
import { Select } from './Select';

const PAGE_SIZE_OPTIONS = [
  { value: '20', label: '20 / page' },
  { value: '50', label: '50 / page' },
  { value: '100', label: '100 / page' },
];

/** Windowed page numbers with ellipses, so 260 orders never render 13 buttons. */
function pageWindow(current: number, total: number): Array<number | 'gap'> {
  if (total <= 7) return Array.from({ length: total }, (_, index) => index + 1);
  if (current <= 4) return [1, 2, 3, 4, 5, 'gap', total];
  if (current >= total - 3) return [1, 'gap', total - 4, total - 3, total - 2, total - 1, total];
  return [1, 'gap', current - 1, current, current + 1, 'gap', total];
}

export function Pagination({
  page,
  pageSize,
  total,
  onPageChange,
  onPageSizeChange,
}: {
  page: number;
  pageSize: number;
  total: number;
  onPageChange: (page: number) => void;
  onPageSizeChange: (pageSize: number) => void;
}) {
  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  const first = total === 0 ? 0 : (page - 1) * pageSize + 1;
  const last = Math.min(page * pageSize, total);

  return (
    <div className="flex items-center justify-between gap-4 border-t border-line px-4 py-2.5">
      <p className="text-caption text-ink-muted">
        Showing <span className="tabular text-ink">{first}</span>–
        <span className="tabular text-ink">{last}</span> of{' '}
        <span className="tabular font-medium text-ink">{total}</span> orders
      </p>

      <div className="flex items-center gap-3">
        <div className="w-[110px]">
          <Select
            ariaLabel="Rows per page"
            value={String(pageSize)}
            options={PAGE_SIZE_OPTIONS}
            placeholder="20 / page"
            onChange={(value) => onPageSizeChange(Number(value) || 20)}
          />
        </div>

        <nav aria-label="Pagination" className="flex items-center gap-1">
          <PageButton
            label="Previous page"
            disabled={page <= 1}
            onClick={() => onPageChange(page - 1)}
          >
            <Icon name="chevron-left" size={14} />
          </PageButton>

          {pageWindow(page, totalPages).map((entry, index) =>
            entry === 'gap' ? (
              <span key={`gap-${index}`} className="px-1 text-caption text-ink-faint">
                …
              </span>
            ) : (
              <PageButton
                key={entry}
                label={`Page ${entry}`}
                active={entry === page}
                onClick={() => onPageChange(entry)}
              >
                <span className="tabular">{entry}</span>
              </PageButton>
            ),
          )}

          <PageButton
            label="Next page"
            disabled={page >= totalPages}
            onClick={() => onPageChange(page + 1)}
          >
            <Icon name="chevron-right" size={14} />
          </PageButton>
        </nav>
      </div>
    </div>
  );
}

function PageButton({
  label,
  active = false,
  disabled = false,
  onClick,
  children,
}: {
  label: string;
  active?: boolean;
  disabled?: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      aria-current={active ? 'page' : undefined}
      disabled={disabled}
      onClick={onClick}
      className={classNames(
        'flex h-7 min-w-[28px] items-center justify-center rounded px-1.5 text-caption transition-colors',
        active
          ? 'bg-interactive font-semibold text-ink-invert'
          : 'text-ink-muted hover:bg-surface-sunken hover:text-ink',
        'disabled:pointer-events-none disabled:opacity-35',
      )}
    >
      {children}
    </button>
  );
}

import { classNames } from '@/lib/format';

export function Skeleton({
  width,
  height = 12,
  className,
}: {
  width?: number | string;
  height?: number;
  className?: string;
}) {
  return (
    <span
      aria-hidden="true"
      style={{ width: width ?? '100%', height }}
      className={classNames('skeleton block', className)}
    />
  );
}

/**
 * Table loading state. PRD §5.3 requires a visible 300–600ms skeleton — an
 * instant response reads as a mock, not a service.
 */
export function TableSkeleton({ rows = 8, columns }: { rows?: number; columns: number[] }) {
  return (
    <div aria-busy="true" aria-label="Loading orders">
      {Array.from({ length: rows }).map((_, rowIndex) => (
        <div
          key={rowIndex}
          className="flex h-row-h items-center gap-4 border-b border-line px-4"
          style={{ opacity: 1 - rowIndex * 0.06 }}
        >
          {columns.map((width, columnIndex) => (
            <Skeleton key={columnIndex} width={width} height={10} />
          ))}
        </div>
      ))}
    </div>
  );
}

export function BlockSkeleton({ lines = 3 }: { lines?: number }) {
  return (
    <div aria-busy="true" className="flex flex-col gap-2.5">
      {Array.from({ length: lines }).map((_, index) => (
        <Skeleton key={index} width={index === lines - 1 ? '60%' : '100%'} height={11} />
      ))}
    </div>
  );
}

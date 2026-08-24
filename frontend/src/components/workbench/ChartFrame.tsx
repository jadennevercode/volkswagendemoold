import { Skeleton } from '@/components/ui';
import { classNames } from '@/lib/format';

/**
 * Chart placeholder sized and framed like the real thing: titled panel, legend,
 * value axis, gridlines and a category axis.
 *
 * Nothing here states a value. The bar variant uses skeleton blocks; the line
 * variant uses a dashed ghost path in the border colour. Both are unmistakably
 * scaffolding — inventing plausible numbers on a dashboard would be exactly the
 * fake data PRD §4.3 rules out.
 */

interface ChartFrameProps {
  title: string;
  caption: string;
  variant: 'bar' | 'line';
  categories: readonly string[];
  legend: readonly string[];
  className?: string;
}

/** Fixed heights — a placeholder that reshuffles on every render reads as noise. */
const BAR_HEIGHTS = [46, 62, 38, 70, 52, 78, 44, 66, 40, 74, 56, 50];

const GHOST_LINE = '0,74 13,62 27,68 40,49 53,55 67,36 80,44 100,26';

export function ChartFrame({
  title,
  caption,
  variant,
  categories,
  legend,
  className,
}: ChartFrameProps) {
  return (
    <section className={classNames('panel flex flex-col', className)}>
      <header className="panel-header">
        <div className="min-w-0">
          <h2 className="heading-section">{title}</h2>
          <p className="text-caption text-ink-muted">{caption}</p>
        </div>
        <ul className="flex shrink-0 items-center gap-3">
          {legend.map((entry) => (
            <li key={entry} className="flex items-center gap-1.5 text-caption text-ink-muted">
              <span aria-hidden="true" className="h-1.5 w-3 rounded-sharp bg-surface-sunken" />
              {entry}
            </li>
          ))}
        </ul>
      </header>

      <div className="flex gap-3 px-4 pb-2 pt-4">
        {/* Value axis. Ticks are skeletons because the scale depends on data. */}
        <div className="flex h-[176px] w-7 shrink-0 flex-col justify-between py-px">
          {[0, 1, 2, 3, 4].map((tick) => (
            <Skeleton key={tick} width={tick === 4 ? 12 : 22} height={7} />
          ))}
        </div>

        <div className="relative h-[176px] flex-1 border-b border-l border-line-strong">
          <div aria-hidden="true" className="absolute inset-0 flex flex-col justify-between">
            {[0, 1, 2, 3, 4].map((line) => (
              <span key={line} className="block border-t border-dashed border-line" />
            ))}
          </div>

          {variant === 'bar' ? (
            <div className="absolute inset-x-2 bottom-0 top-0 flex items-end gap-2">
              {BAR_HEIGHTS.map((height, index) => (
                <span key={index} className="flex-1">
                  <Skeleton width="100%" height={Math.round((height / 100) * 176)} />
                </span>
              ))}
            </div>
          ) : (
            <svg
              aria-hidden="true"
              viewBox="0 0 100 100"
              preserveAspectRatio="none"
              className="absolute inset-0 h-full w-full"
            >
              <polyline
                points={GHOST_LINE}
                fill="none"
                stroke="var(--color-border-strong)"
                strokeWidth={1.5}
                strokeDasharray="4 4"
                strokeLinecap="round"
                vectorEffect="non-scaling-stroke"
              />
            </svg>
          )}
        </div>
      </div>

      {/* Category axis — these labels are real; only the series is missing. */}
      <ul className="flex justify-between gap-2 pb-3.5 pl-[52px] pr-6 text-micro text-ink-faint">
        {categories.map((category) => (
          <li key={category}>{category}</li>
        ))}
      </ul>
    </section>
  );
}

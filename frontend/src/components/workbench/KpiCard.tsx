import { Skeleton } from '@/components/ui';

/**
 * A workbench KPI tile.
 *
 * The title, the unit and the provenance footnote are real — only the measure
 * itself is a skeleton block. PRD §4.3 asks for a framed dashboard waiting for
 * data, not a greyed-out module, and the difference is entirely in how much of
 * the card survives the missing number.
 */
interface KpiCardProps {
  label: string;
  unit: string;
  footnote: string;
}

export function KpiCard({ label, unit, footnote }: KpiCardProps) {
  return (
    <article className="panel px-4 pb-3 pt-3.5">
      <p className="label-micro">{label}</p>

      <div className="mt-3 flex items-end gap-2">
        <Skeleton width={82} height={26} />
        <span className="pb-0.5 text-caption text-ink-faint">{unit}</span>
      </div>

      <p className="mt-3 border-t border-line pt-2 text-caption text-ink-faint">{footnote}</p>
    </article>
  );
}

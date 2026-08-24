import { Tooltip } from '@/components/ui';
import { classNames } from '@/lib/format';

/**
 * Paint chip. The hex is the identity of the trim in the catalogue, so the
 * swatch carries the colour name in a tooltip rather than truncating it into
 * an already dense cell.
 */
export function ColorSwatch({
  hex,
  name,
  size = 12,
  className,
}: {
  hex: string | null | undefined;
  name: string;
  size?: number;
  className?: string;
}) {
  const chip = (
    <span
      style={{ background: hex ?? 'transparent', width: size, height: size }}
      className={classNames(
        'inline-block shrink-0 rounded-sharp ring-1 ring-inset ring-black/20',
        !hex && 'bg-surface-sunken',
        className,
      )}
    />
  );

  return (
    <Tooltip content={name} placement="top" delay={250}>
      <span className="inline-flex items-center" aria-label={`Exterior colour: ${name}`}>
        {chip}
      </span>
    </Tooltip>
  );
}

/** Labelled variant for the detail panels, where there is room for the name. */
export function ColorField({ hex, name }: { hex: string | null | undefined; name: string }) {
  return (
    <span className="inline-flex items-center gap-2">
      <span
        aria-hidden="true"
        style={{ background: hex ?? 'transparent' }}
        className="h-3.5 w-3.5 shrink-0 rounded-sharp ring-1 ring-inset ring-black/20"
      />
      <span className="field-value">{name}</span>
      {hex ? <span className="tabular text-caption text-ink-faint">{hex.toUpperCase()}</span> : null}
    </span>
  );
}

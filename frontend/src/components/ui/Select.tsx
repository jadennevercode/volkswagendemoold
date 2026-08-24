import { classNames } from '@/lib/format';
import { Icon } from './Icon';
import { Popover } from './Popover';

export interface SelectOption {
  value: string;
  label: string;
  /** Optional colour chip, used for exterior colours and status dots. */
  swatch?: string;
}

const TRIGGER_BASE =
  'flex h-8 w-full items-center gap-2 rounded border border-line-strong bg-canvas px-2.5 text-body ' +
  'transition-colors duration-[var(--duration-fast)] hover:border-interactive ' +
  'focus:border-interactive focus:outline-none focus:ring-2 focus:ring-interactive/25 ' +
  'disabled:cursor-not-allowed disabled:bg-surface disabled:text-ink-faint';

export function Select({
  value,
  options,
  placeholder = 'All',
  onChange,
  disabled,
  ariaLabel,
}: {
  value: string;
  options: SelectOption[];
  placeholder?: string;
  onChange: (value: string) => void;
  disabled?: boolean;
  ariaLabel?: string;
}) {
  const selected = options.find((option) => option.value === value);

  return (
    <Popover
      width="100%"
      trigger={(props) => (
        <button
          type="button"
          {...props}
          disabled={disabled}
          aria-label={ariaLabel}
          className={TRIGGER_BASE}
        >
          <span className={classNames('truncate', selected ? 'text-ink' : 'text-ink-faint')}>
            {selected?.label ?? placeholder}
          </span>
          <Icon name="chevron-down" size={14} className="ml-auto shrink-0 text-ink-faint" />
        </button>
      )}
    >
      {(close) => (
        <ul role="listbox" className="max-h-[280px] overflow-y-auto py-1">
          <OptionRow
            label={placeholder}
            selected={!value}
            onSelect={() => {
              onChange('');
              close();
            }}
            muted
          />
          {options.map((option) => (
            <OptionRow
              key={option.value}
              label={option.label}
              swatch={option.swatch}
              selected={option.value === value}
              onSelect={() => {
                onChange(option.value);
                close();
              }}
            />
          ))}
        </ul>
      )}
    </Popover>
  );
}

export function MultiSelect({
  values,
  options,
  placeholder = 'All',
  onChange,
  ariaLabel,
}: {
  values: string[];
  options: SelectOption[];
  placeholder?: string;
  onChange: (values: string[]) => void;
  ariaLabel?: string;
}) {
  const summary =
    values.length === 0
      ? placeholder
      : values.length === 1
        ? (options.find((option) => option.value === values[0])?.label ?? placeholder)
        : `${values.length} selected`;

  const toggle = (value: string) => {
    onChange(values.includes(value) ? values.filter((entry) => entry !== value) : [...values, value]);
  };

  return (
    <Popover
      width="100%"
      trigger={(props) => (
        <button type="button" {...props} aria-label={ariaLabel} className={TRIGGER_BASE}>
          <span className={classNames('truncate', values.length ? 'text-ink' : 'text-ink-faint')}>
            {summary}
          </span>
          <Icon name="chevron-down" size={14} className="ml-auto shrink-0 text-ink-faint" />
        </button>
      )}
    >
      <ul role="listbox" aria-multiselectable className="max-h-[280px] overflow-y-auto py-1">
        {options.map((option) => (
          <OptionRow
            key={option.value}
            label={option.label}
            swatch={option.swatch}
            selected={values.includes(option.value)}
            onSelect={() => toggle(option.value)}
            checkbox
          />
        ))}
      </ul>
      {values.length > 0 ? (
        <div className="border-t border-line px-2 py-1.5">
          <button
            type="button"
            onClick={() => onChange([])}
            className="text-caption text-interactive transition-colors hover:text-interactive-hover"
          >
            Clear selection
          </button>
        </div>
      ) : null}
    </Popover>
  );
}

function OptionRow({
  label,
  swatch,
  selected,
  onSelect,
  checkbox = false,
  muted = false,
}: {
  label: string;
  swatch?: string;
  selected: boolean;
  onSelect: () => void;
  checkbox?: boolean;
  muted?: boolean;
}) {
  return (
    <li>
      <button
        type="button"
        role="option"
        aria-selected={selected}
        onClick={onSelect}
        className={classNames(
          'flex w-full items-center gap-2 px-2.5 py-1.5 text-left text-body transition-colors',
          selected ? 'bg-interactive-wash text-interactive' : 'text-ink hover:bg-surface',
          muted && !selected && 'text-ink-muted',
        )}
      >
        {checkbox ? (
          <span
            aria-hidden="true"
            className={classNames(
              'flex h-[14px] w-[14px] shrink-0 items-center justify-center rounded-sharp border',
              selected ? 'border-interactive bg-interactive text-ink-invert' : 'border-line-strong bg-canvas',
            )}
          >
            {selected ? <Icon name="check" size={10} strokeWidth={2.2} /> : null}
          </span>
        ) : null}
        {swatch ? (
          <span
            aria-hidden="true"
            style={{ background: swatch }}
            className="h-3 w-3 shrink-0 rounded-full ring-1 ring-inset ring-black/15"
          />
        ) : null}
        <span className="truncate">{label}</span>
        {!checkbox && selected ? <Icon name="check" size={13} className="ml-auto shrink-0" /> : null}
      </button>
    </li>
  );
}

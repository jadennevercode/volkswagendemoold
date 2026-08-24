import { useEffect, useRef, useState, type FormEvent } from 'react';
import { Icon } from '@/components/ui';
import { classNames } from '@/lib/format';

/**
 * Global search — a documented placeholder (PRD §4.1): focusable, accepts
 * typing, and Enter does nothing.
 *
 * Silence is the specified behaviour. No toast, no error, no "coming soon"
 * dialog — an enterprise search box that shouts at you for pressing Enter is
 * less believable than one that simply returns nothing. Assistive tech still
 * gets the truth through the described hint.
 *
 * The `/` shortcut shown on the right is real: advertising a key that does
 * nothing would be a worse lie than the empty result set.
 */
export function GlobalSearch() {
  const [value, setValue] = useState('');
  const [focused, setFocused] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== '/' || event.metaKey || event.ctrlKey || event.altKey) return;
      const target = event.target as HTMLElement | null;
      const tag = target?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || target?.isContentEditable) return;
      event.preventDefault();
      inputRef.current?.focus();
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const onSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
  };

  return (
    <form role="search" onSubmit={onSubmit} className="w-[440px] max-w-full">
      <label htmlFor="voms-global-search" className="sr-only">
        Search orders
      </label>
      <div
        className={classNames(
          'flex h-8 items-center gap-2 rounded border px-2.5 transition-colors duration-[var(--duration-fast)]',
          focused
            ? 'border-interactive bg-canvas'
            : 'border-line bg-surface hover:border-line-strong',
        )}
      >
        <Icon
          name="search"
          size={14}
          className={classNames('shrink-0', focused ? 'text-interactive' : 'text-ink-faint')}
        />
        <input
          id="voms-global-search"
          ref={inputRef}
          type="text"
          value={value}
          onChange={(event) => setValue(event.target.value)}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          aria-describedby="voms-global-search-hint"
          placeholder="Search order no. / customer name / VIN"
          className="w-full bg-transparent text-body text-ink outline-none placeholder:text-ink-faint"
        />
        {value || focused ? null : (
          <kbd className="tabular shrink-0 rounded-sharp border border-line-strong px-1 text-[10px] leading-4 text-ink-faint">
            /
          </kbd>
        )}
      </div>
      <p id="voms-global-search-hint" className="sr-only">
        Global search is not connected in this demo environment. Use Order Management to query
        orders.
      </p>
    </form>
  );
}

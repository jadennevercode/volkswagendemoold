/**
 * Wraps a channel-triplet CSS variable so Tailwind can inject the alpha value
 * from a `/NN` modifier, falling back to a fully opaque colour without one.
 */
const withAlpha = (variable) => `rgb(var(${variable}) / <alpha-value>)`;

/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    // Deliberately narrow: PC-first enterprise console per PRD §9.
    screens: {
      md: '1366px',
      lg: '1440px',
      xl: '1920px',
    },
    extend: {
      // Mapped through the `--rgb-*` channel tokens so alpha modifiers work:
      // `ring-interactive/25` and `text-ink-invert/70` both compile. Pointing
      // these at the composed `--color-*` variables would make every
      // alpha-modified utility silently emit no CSS at all.
      colors: {
        canvas: withAlpha('--rgb-canvas'),
        surface: withAlpha('--rgb-surface'),
        'surface-raised': withAlpha('--rgb-canvas'),
        'surface-sunken': withAlpha('--rgb-surface-sunken'),
        line: withAlpha('--rgb-border'),
        'line-strong': withAlpha('--rgb-border-strong'),
        navy: withAlpha('--rgb-navy'),
        'navy-soft': withAlpha('--rgb-navy-soft'),
        'navy-deep': withAlpha('--rgb-navy-deep'),
        interactive: withAlpha('--rgb-interactive'),
        'interactive-hover': withAlpha('--rgb-interactive-hover'),
        'interactive-wash': withAlpha('--rgb-interactive-wash'),
        accent: withAlpha('--rgb-accent'),
        ink: withAlpha('--rgb-text'),
        'ink-muted': withAlpha('--rgb-text-muted'),
        'ink-faint': withAlpha('--rgb-text-faint'),
        'ink-invert': withAlpha('--rgb-text-invert'),
        success: withAlpha('--rgb-success'),
        warning: withAlpha('--rgb-warning'),
        danger: withAlpha('--rgb-danger'),
        info: withAlpha('--rgb-info'),
        progress: withAlpha('--rgb-progress'),
        // Terminal wash tints — never tinted further, so no alpha channel.
        'success-wash': 'var(--color-success-wash)',
        'warning-wash': 'var(--color-warning-wash)',
        'danger-wash': 'var(--color-danger-wash)',
        'info-wash': 'var(--color-info-wash)',
        'neutral-wash': 'var(--color-neutral-wash)',
        'progress-wash': 'var(--color-progress-wash)',
      },
      fontFamily: {
        sans: 'var(--font-sans)',
        mono: 'var(--font-mono)',
      },
      fontSize: {
        micro: ['11px', { lineHeight: '16px', letterSpacing: '0.04em' }],
        caption: ['12px', { lineHeight: '18px' }],
        body: ['13px', { lineHeight: '20px' }],
        'body-lg': ['14px', { lineHeight: '22px' }],
        title: ['16px', { lineHeight: '24px' }],
        'title-lg': ['20px', { lineHeight: '28px' }],
        display: ['28px', { lineHeight: '36px', letterSpacing: '-0.01em' }],
      },
      borderRadius: {
        sharp: '2px',
        DEFAULT: '4px',
        md: '6px',
        lg: '8px',
      },
      spacing: {
        'row-h': 'var(--size-row-height)',
        'topbar-h': 'var(--size-topbar-height)',
        'sidebar-w': 'var(--size-sidebar-width)',
        'sidebar-collapsed-w': 'var(--size-sidebar-collapsed-width)',
      },
      boxShadow: {
        // Overlays only. Flat surfaces use borders.
        overlay: '0 12px 32px -8px rgb(11 27 51 / 0.18), 0 2px 8px -2px rgb(11 27 51 / 0.10)',
        popover: '0 6px 20px -4px rgb(11 27 51 / 0.16), 0 1px 4px rgb(11 27 51 / 0.08)',
        tooltip: '0 4px 12px -2px rgb(11 27 51 / 0.22)',
      },
      transitionTimingFunction: {
        'out-expo': 'cubic-bezier(0.16, 1, 0.3, 1)',
      },
      zIndex: {
        sticky: '20',
        dropdown: '40',
        overlay: '60',
        toast: '80',
        tooltip: '90',
      },
    },
  },
  plugins: [],
};

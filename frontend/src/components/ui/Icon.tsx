import type { SVGProps } from 'react';

/**
 * Inline 16px stroke icons. Self-contained so the bundle carries no icon
 * dependency and the CSP stays strict.
 */

export type IconName =
  | 'dashboard'
  | 'funnel'
  | 'file'
  | 'users'
  | 'car'
  | 'calendar'
  | 'coin'
  | 'wrench'
  | 'megaphone'
  | 'bell'
  | 'chart'
  | 'gear'
  | 'chevron-down'
  | 'chevron-right'
  | 'chevron-left'
  | 'search'
  | 'sidebar'
  | 'help'
  | 'eye'
  | 'eye-off'
  | 'close'
  | 'check'
  | 'download'
  | 'printer'
  | 'pencil'
  | 'plus'
  | 'refresh'
  | 'external'
  | 'alert'
  | 'info'
  | 'clock';

const PATHS: Record<IconName, string> = {
  dashboard: 'M3 3h6v7H3zM11 3h6v4h-6zM11 9h6v8h-6zM3 12h6v5H3z',
  funnel: 'M2.5 3.5h15l-6 7v6l-3 1.5v-7.5z',
  file: 'M4.5 2.5h7l4 4v11h-11zM11.5 2.5v4h4',
  users: 'M7 9a2.6 2.6 0 100-5.2A2.6 2.6 0 007 9zM2.5 17v-1.6A3.4 3.4 0 015.9 12h2.2a3.4 3.4 0 013.4 3.4V17M13.2 4.2a2.6 2.6 0 010 5.1M14 12h.6a3.4 3.4 0 013.4 3.4V17',
  car: 'M3 12.5h14M4.5 12.5V9l1.7-4h7.6l1.7 4v3.5M4.5 15.5v1.5H7v-1.5M13 15.5V17h2.5v-1.5M6.5 12.5h-2M15.5 12.5h-2M3 9h14',
  calendar: 'M3 5.5h14v12H3zM3 9h14M7 3v3M13 3v3M6.5 12h2M11.5 12h2',
  coin: 'M10 17a7 7 0 100-14 7 7 0 000 14zM10 6v8M12.2 7.7c-.5-.8-1.3-1.2-2.2-1.2-1.3 0-2.2.8-2.2 1.8s.8 1.5 2.2 1.8 2.2.8 2.2 1.8-.9 1.8-2.2 1.8c-.9 0-1.8-.4-2.2-1.2',
  wrench: 'M12.6 3.4a4 4 0 00-4.9 5.2l-4.4 4.4a1.6 1.6 0 002.3 2.3l4.4-4.4a4 4 0 005.2-4.9L13 8.2l-2-2z',
  megaphone: 'M3 8v4h3l6 3.5V4.5L6 8zM14.5 7.5a3.2 3.2 0 010 5M3 12v3.5h2V12',
  bell: 'M10 3a4.5 4.5 0 00-4.5 4.5c0 4-1.5 5-1.5 5h12s-1.5-1-1.5-5A4.5 4.5 0 0010 3zM8.5 15.5a1.7 1.7 0 003 0',
  chart: 'M3 17V3M3 17h14M6.5 14V9M10 14V5.5M13.5 14v-3.5',
  gear: 'M10 12.6a2.6 2.6 0 100-5.2 2.6 2.6 0 000 5.2zM16.2 12.1l1.3.9-1.4 2.4-1.5-.5a5.3 5.3 0 01-1.5.9l-.3 1.6H10l-.3-1.6a5.3 5.3 0 01-1.5-.9l-1.5.5L5.3 13l1.3-.9a5.4 5.4 0 010-1.7l-1.3-.9 1.4-2.4 1.5.5c.4-.4.9-.7 1.5-.9l.3-1.6h2.8l.3 1.6c.6.2 1.1.5 1.5.9l1.5-.5 1.4 2.4-1.3.9a5.4 5.4 0 010 1.7z',
  'chevron-down': 'M5 7.5l5 5 5-5',
  'chevron-right': 'M7.5 4l5.5 6-5.5 6',
  'chevron-left': 'M12.5 4L7 10l5.5 6',
  search: 'M9 15a6 6 0 100-12 6 6 0 000 12zM13.5 13.5L17.5 17.5',
  sidebar: 'M3 4h14v12H3zM8 4v12',
  help: 'M10 17.5a7.5 7.5 0 100-15 7.5 7.5 0 000 15zM8 8a2 2 0 113 1.7c-.6.4-1 .8-1 1.6M10 14.2h.01',
  eye: 'M1.8 10S4.8 4.8 10 4.8 18.2 10 18.2 10 15.2 15.2 10 15.2 1.8 10 1.8 10zM10 12.4a2.4 2.4 0 100-4.8 2.4 2.4 0 000 4.8z',
  'eye-off': 'M8.3 5.1A6.9 6.9 0 0110 4.9c5.2 0 8.2 5.1 8.2 5.1a13 13 0 01-2.3 2.9M5.6 6.3A13.2 13.2 0 001.8 10s3 5.1 8.2 5.1a7 7 0 003-.7M8.4 8.5a2.4 2.4 0 003.3 3.3M2.5 2.5l15 15',
  close: 'M5 5l10 10M15 5L5 15',
  check: 'M4 10.5l4 4 8-9',
  download: 'M10 3v9M6 8.5l4 4 4-4M3.5 16.5h13',
  printer: 'M6 7.5V3h8v4.5M6 14.5H3.5v-7h13v7H14M6 11.5h8V17H6z',
  pencil: 'M13.5 3.5l3 3L7 16H4v-3zM11.5 5.5l3 3',
  plus: 'M10 4v12M4 10h12',
  refresh: 'M16.5 10a6.5 6.5 0 11-2-4.7M16.5 3v3.5H13',
  external: 'M11 3.5h5.5V9M16.5 3.5L9 11M14 12v4.5h-11V5.5H8',
  alert: 'M10 3.2L18 16.8H2zM10 8v3.6M10 14.2h.01',
  info: 'M10 17.5a7.5 7.5 0 100-15 7.5 7.5 0 000 15zM10 9.2v4.6M10 6.4h.01',
  clock: 'M10 17.5a7.5 7.5 0 100-15 7.5 7.5 0 000 15zM10 5.8V10l2.8 1.8',
};

interface IconProps extends Omit<SVGProps<SVGSVGElement>, 'name'> {
  name: IconName;
  size?: number;
}

export function Icon({ name, size = 16, className, ...rest }: IconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 20 20"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.4}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
      className={className}
      {...rest}
    >
      <path d={PATHS[name]} />
    </svg>
  );
}

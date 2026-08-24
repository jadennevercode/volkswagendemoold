/**
 * Navigation — single source of truth for the whole information architecture.
 * Mirrors docs/DEMO-CONTRACT.md §7. Twelve top-level modules, 45 second-level
 * items, exactly one real route.
 *
 * `status` drives placeholder behaviour (PRD §4.3):
 *   live        real route, fully interactive
 *   skeleton    routable, renders a framed empty state (not greyed out)
 *   placeholder greyed to 45%, cursor not-allowed, never navigates
 */

export type NavStatus = 'live' | 'skeleton' | 'placeholder';

export type NavIcon =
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
  | 'gear';

export interface NavChild {
  id: string;
  label: string;
  status: NavStatus;
  path?: string;
  /** Pending-work count. Kept even when the item is inert — PRD §4.3. */
  badge?: number;
}

export interface NavModule {
  id: string;
  label: string;
  icon: NavIcon;
  status: NavStatus;
  path?: string;
  children: NavChild[];
}

const placeholder = (id: string, label: string, badge?: number): NavChild => ({
  id,
  label,
  status: 'placeholder',
  ...(badge === undefined ? {} : { badge }),
});

export const NAVIGATION: NavModule[] = [
  {
    id: 'workbench',
    label: 'Workbench',
    icon: 'dashboard',
    status: 'skeleton',
    path: '/workbench',
    children: [],
  },
  {
    id: 'leads',
    label: 'Leads & Opportunities',
    icon: 'funnel',
    status: 'placeholder',
    children: [
      placeholder('leads-management', 'Lead Management'),
      placeholder('leads-testdrive', 'Test Drive Booking'),
      placeholder('leads-followup', 'Opportunity Follow-up'),
      placeholder('leads-loss', 'Loss Analysis'),
    ],
  },
  {
    id: 'sales-orders',
    label: 'Sales Orders',
    icon: 'file',
    status: 'live',
    children: [
      { id: 'order-management', label: 'Order Management', status: 'live', path: '/orders' },
      placeholder('order-approval', 'Order Approval', 12),
      placeholder('order-changes', 'Changes & Refunds'),
      placeholder('order-templates', 'Order Templates'),
    ],
  },
  {
    id: 'customers',
    label: 'Customer Management',
    icon: 'users',
    status: 'placeholder',
    children: [
      placeholder('customer-profiles', 'Customer Profiles'),
      placeholder('customer-tags', 'Customer Tags'),
      placeholder('customer-comms', 'Communication Records'),
      placeholder('customer-satisfaction', 'Satisfaction Surveys'),
    ],
  },
  {
    id: 'vehicles',
    label: 'Vehicles & Inventory',
    icon: 'car',
    status: 'placeholder',
    children: [
      placeholder('vehicles-instock', 'In-Stock Vehicles'),
      placeholder('vehicles-intransit', 'In-Transit Vehicles'),
      placeholder('vehicles-config', 'Model Configuration Library'),
      placeholder('vehicles-transfer', 'Transfer Management'),
      placeholder('vehicles-vin', 'VIN Matching'),
    ],
  },
  {
    id: 'delivery',
    label: 'Delivery Management',
    icon: 'calendar',
    status: 'placeholder',
    children: [
      placeholder('delivery-scheduling', 'Delivery Scheduling'),
      placeholder('delivery-tasks', 'Delivery Tasks', 8),
      placeholder('delivery-pdi', 'PDI Inspection'),
      placeholder('delivery-confirmation', 'Delivery Confirmation'),
      placeholder('delivery-registration', 'Registration & Insurance'),
    ],
  },
  {
    id: 'finance',
    label: 'Finance & Payments',
    icon: 'coin',
    status: 'placeholder',
    children: [
      placeholder('finance-deposit', 'Deposit Management'),
      placeholder('finance-balance', 'Balance Settlement'),
      placeholder('finance-installment', 'Installment Financing'),
      placeholder('finance-invoice', 'Invoice Management'),
      placeholder('finance-reconciliation', 'Financial Reconciliation'),
    ],
  },
  {
    id: 'aftersales',
    label: 'After-Sales & Service',
    icon: 'wrench',
    status: 'placeholder',
    children: [
      placeholder('aftersales-tickets', 'Service Tickets', 5),
      placeholder('aftersales-maintenance', 'Maintenance Booking'),
      placeholder('aftersales-warranty', 'Warranty & Claims'),
      placeholder('aftersales-roadside', 'Roadside Assistance'),
    ],
  },
  {
    id: 'marketing',
    label: 'Marketing & Campaigns',
    icon: 'megaphone',
    status: 'placeholder',
    children: [
      placeholder('marketing-campaigns', 'Campaign Management'),
      placeholder('marketing-promotions', 'Promotions & Incentives'),
      placeholder('marketing-attribution', 'Channel Attribution'),
      placeholder('marketing-assets', 'Content Assets'),
    ],
  },
  {
    id: 'notifications',
    label: 'Notification Center',
    icon: 'bell',
    status: 'placeholder',
    children: [
      placeholder('notification-templates', 'Notification Templates'),
      placeholder('notification-rules', 'Sending Rules'),
      placeholder('notification-records', 'Global Send Records'),
      placeholder('notification-channels', 'Channel Configuration'),
    ],
  },
  {
    id: 'reports',
    label: 'Reports & Analytics',
    icon: 'chart',
    status: 'placeholder',
    children: [
      placeholder('reports-sales', 'Sales Dashboard'),
      placeholder('reports-delivery', 'Delivery Achievement Rate'),
      placeholder('reports-advisor', 'Advisor Performance'),
      placeholder('reports-custom', 'Custom Reports'),
    ],
  },
  {
    id: 'system',
    label: 'System Management',
    icon: 'gear',
    status: 'placeholder',
    children: [
      placeholder('system-users', 'Users & Roles'),
      placeholder('system-permissions', 'Permission Configuration'),
      placeholder('system-stores', 'Store Management'),
      placeholder('system-dictionary', 'Data Dictionary'),
      placeholder('system-logs', 'Operation Logs'),
    ],
  },
];

export const PLACEHOLDER_TOOLTIP = 'This module is not available in the demo environment';

/** Modules that start expanded so the live path is visible on first paint. */
export const DEFAULT_EXPANDED_MODULE_IDS = ['sales-orders'];

export interface Crumb {
  label: string;
  path?: string;
}

/**
 * Breadcrumb trail for a pathname. Detail pages append their own leaf, so an
 * optional `leaf` is accepted rather than parsed out of the URL.
 */
export function breadcrumbsFor(pathname: string, leaf?: string): Crumb[] {
  const trail: Crumb[] = [{ label: 'Home', path: '/workbench' }];

  for (const module of NAVIGATION) {
    if (module.path && pathname === module.path) {
      trail.push({ label: module.label });
      return trail;
    }
    const child = module.children.find(
      (item) => item.path && (pathname === item.path || pathname.startsWith(`${item.path}/`)),
    );
    if (child) {
      trail.push({ label: module.label });
      trail.push(
        pathname === child.path && !leaf
          ? { label: child.label }
          : { label: child.label, path: child.path },
      );
      if (leaf) trail.push({ label: leaf });
      return trail;
    }
  }

  return trail;
}

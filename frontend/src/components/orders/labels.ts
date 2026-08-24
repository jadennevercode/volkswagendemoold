/**
 * Code -> label resolution for the order screens.
 *
 * Enums that drive filter controls come from `GET /dictionaries` and are
 * resolved through `enumLabel`. Enums that only ever appear as read-only
 * detail values (audit operation types, payment types, tracking nodes) are not
 * in the dictionary payload, so their labels live here - taken verbatim from
 * DEMO-CONTRACT Sect. 2.3.
 */

import { EMPTY_PLACEHOLDER } from '@/lib/format';
import type { EnumOption } from '@/lib/types';

export function enumLabel(
  options: EnumOption[] | undefined,
  code: string | null | undefined,
  fallback?: Record<string, string>,
): string {
  if (!code) return EMPTY_PLACEHOLDER;
  const fromDictionary = options?.find((option) => option.code === code)?.label;
  if (fromDictionary) return fromDictionary;
  // The dictionary is the source of truth, but a code it does not carry must
  // still read as a business term, not as a raw enum.
  return fallback?.[code] ?? humanise(code);
}

export const PRODUCTION_STATUS_LABEL: Record<string, string> = {
  NOT_SCHEDULED: 'Not Scheduled',
  SCHEDULED: 'Scheduled',
  IN_PRODUCTION: 'In Production',
  OFF_LINE: 'Off Production Line',
};

export const LOGISTICS_STATUS_LABEL: Record<string, string> = {
  NOT_SHIPPED: 'Not Shipped',
  IN_TRANSIT: 'In Transit',
  ARRIVED: 'Arrived at Store',
};

export const ORDER_TYPE_LABEL: Record<string, string> = {
  INDIVIDUAL: 'Individual',
  CORPORATE: 'Corporate',
  KEY_ACCOUNT: 'Key Account',
};

export const SOURCE_CHANNEL_LABEL: Record<string, string> = {
  STORE: 'Store',
  WEBSITE: 'Website',
  APP: 'Mobile App',
  LIVESTREAM: 'Livestream',
  REFERRAL: 'Referral',
};

export const PAYMENT_METHOD_LABEL: Record<string, string> = {
  FULL_PAYMENT: 'Full Payment',
  INSTALLMENT: 'Installment',
};

/** Last-resort readable form for a code the dictionary does not carry. */
export function humanise(code: string): string {
  return code
    .toLowerCase()
    .split('_')
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');
}

export const OPERATION_TYPE_LABEL: Record<string, string> = {
  ORDER_CREATED: 'Order Created',
  STATUS_CHANGED: 'Status Changed',
  DELIVERY_DATE_CHANGED: 'Delivery Date Changed',
  REMARK_ADDED: 'Remark Added',
  PAYMENT_RECEIVED: 'Payment Received',
  VIN_ASSIGNED: 'VIN Assigned',
  SENSITIVE_FIELD_VIEWED: 'Sensitive Field Viewed',
  APS_SYNC: 'APS Sync',
};

export const PAYMENT_TYPE_LABEL: Record<string, string> = {
  DEPOSIT: 'Deposit',
  BALANCE: 'Balance',
  OTHER: 'Other',
};

export const TRACKING_NODE_LABEL: Record<string, string> = {
  SCHEDULED: 'Production Scheduled',
  OFF_LINE: 'Off Production Line',
  SHIPPED: 'Shipped',
  ARRIVED: 'Arrived at Store',
  PDI: 'PDI Completed',
};

/** Field names in the audit trail are wire identifiers; show business names. */
export const FIELD_NAME_LABEL: Record<string, string> = {
  estimatedDeliveryDate: 'Estimated Delivery Date',
  orderStatus: 'Order Status',
  vin: 'VIN',
  remark: 'Remark',
  customerPhone: 'Customer Phone',
  paidAmount: 'Paid Amount',
  productionStatus: 'Production Status',
  logisticsStatus: 'Logistics Status',
  actualDeliveryDate: 'Actual Delivery Date',
};

export function fieldLabel(fieldName: string | null): string | null {
  if (!fieldName) return null;
  return FIELD_NAME_LABEL[fieldName] ?? humanise(fieldName);
}

export function operationLabel(operationType: string): string {
  return OPERATION_TYPE_LABEL[operationType] ?? humanise(operationType);
}

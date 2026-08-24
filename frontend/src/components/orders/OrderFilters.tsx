import { useId, useState, type FormEvent } from 'react';
import {
  Button,
  DateRangeField,
  Field,
  Icon,
  MultiSelect,
  Select,
  TextInput,
  Tooltip,
  type SelectOption,
} from '@/components/ui';
import { classNames } from '@/lib/format';
import type { Dictionaries, Permissions, SessionUser } from '@/lib/types';
import type { OrderListState } from '@/hooks/useUrlState';
import { countActiveFilters } from '@/hooks/useUrlState';
import { isStoreFilterLocked, storeFilterLockReason } from './orderRules';
import { PlaceholderAction } from './PlaceholderAction';

/**
 * PRD Sect. 5.1.1 search panel - nine fields, four of them above the fold.
 *
 * The panel is deliberately the densest surface in the product: 8px gutters,
 * 32px controls, no section padding to spare. Detail panels breathe; a search
 * header earns its place by staying out of the way of the table.
 *
 * Changes are applied as they are made (the list hook debounces text), so
 * "Search" is a re-run rather than the only way to see results. That matches
 * how operators actually use a console: type, watch, adjust.
 */

interface OrderFiltersProps {
  state: OrderListState;
  dictionaries: Dictionaries | null;
  user: SessionUser | undefined;
  permissions: Permissions | undefined;
  onChange: (patch: Partial<OrderListState>) => void;
  onReset: () => void;
  onSearch: () => void;
}

export function OrderFilters({
  state,
  dictionaries,
  user,
  permissions,
  onChange,
  onReset,
  onSearch,
}: OrderFiltersProps) {
  const [expanded, setExpanded] = useState(false);
  const fieldId = useId();

  const modelOptions: SelectOption[] =
    dictionaries?.models.map((model) => ({ value: model.modelCode, label: model.modelName })) ?? [];

  const statusOptions: SelectOption[] =
    dictionaries?.orderStatuses.map((status) => ({ value: status.code, label: status.label })) ?? [];

  const storeOptions: SelectOption[] =
    dictionaries?.stores.map((store) => ({
      value: store.storeId,
      label: `${store.name} · ${store.city}`,
    })) ?? [];

  const advisorOptions: SelectOption[] =
    dictionaries?.deliveryAdvisors.map((advisor) => ({ value: advisor, label: advisor })) ?? [];

  const storeLocked = isStoreFilterLocked(user?.role);
  const activeCount = countActiveFilters(state);
  const canExport = permissions?.exportOrders ?? false;

  const submit = (event: FormEvent) => {
    event.preventDefault();
    onSearch();
  };

  return (
    <form
      onSubmit={submit}
      aria-label="Order search"
      className="panel overflow-hidden"
    >
      <div className="grid grid-cols-4 gap-x-4 gap-y-3 px-4 pb-3.5 pt-3.5">
        <Field label="Order No." htmlFor={`${fieldId}-orderNo`} hint="Partial match supported">
          <TextInput
            id={`${fieldId}-orderNo`}
            value={state.orderNo}
            placeholder="SO-2026-000123"
            className="tabular"
            onChange={(event) => onChange({ orderNo: event.target.value })}
          />
        </Field>

        <Field label="Customer Name" htmlFor={`${fieldId}-customerName`}>
          <TextInput
            id={`${fieldId}-customerName`}
            value={state.customerName}
            placeholder="Name"
            onChange={(event) => onChange({ customerName: event.target.value })}
          />
        </Field>

        <Field
          label="Customer Phone"
          htmlFor={`${fieldId}-customerPhone`}
          hint="Last 4 digits are enough"
        >
          <TextInput
            id={`${fieldId}-customerPhone`}
            value={state.customerPhone}
            placeholder="6721"
            inputMode="numeric"
            className="tabular"
            onChange={(event) => onChange({ customerPhone: event.target.value })}
          />
        </Field>

        <Field label="Order Status">
          <MultiSelect
            ariaLabel="Order status"
            values={state.statuses}
            options={statusOptions}
            placeholder="Any status"
            onChange={(statuses) => onChange({ statuses })}
          />
        </Field>

        {expanded ? (
          <>
            <Field label="Model">
              <MultiSelect
                ariaLabel="Model"
                values={state.modelCodes}
                options={modelOptions}
                placeholder="All models"
                onChange={(modelCodes) => onChange({ modelCodes })}
              />
            </Field>

            <Field
              label="Delivery Store"
              hint={storeLocked && user ? `Locked to ${user.storeName}` : undefined}
            >
              {storeLocked && user ? (
                <Tooltip
                  placement="top"
                  content={storeFilterLockReason(user.storeName, user.scopeLabel)}
                >
                  <span className="block">
                    <Select
                      ariaLabel="Delivery store"
                      value={user.storeId}
                      options={[{ value: user.storeId, label: user.storeName }]}
                      placeholder={user.storeName}
                      disabled
                      onChange={() => undefined}
                    />
                  </span>
                </Tooltip>
              ) : (
                <Select
                  ariaLabel="Delivery store"
                  value={state.storeId}
                  options={storeOptions}
                  placeholder="All stores in scope"
                  onChange={(storeId) => onChange({ storeId })}
                />
              )}
            </Field>

            <Field label="Delivery Advisor">
              <Select
                ariaLabel="Delivery advisor"
                value={state.advisorId}
                options={advisorOptions}
                placeholder="Any advisor"
                onChange={(advisorId) => onChange({ advisorId })}
              />
            </Field>

            <div aria-hidden="true" />

            <div className="col-span-2">
              <DateRangeField
                label="Order Date"
                from={state.orderedFrom}
                to={state.orderedTo}
                onFromChange={(orderedFrom) => onChange({ orderedFrom })}
                onToChange={(orderedTo) => onChange({ orderedTo })}
              />
            </div>

            <div className="col-span-2">
              <DateRangeField
                label="Estimated Delivery Date"
                from={state.etaFrom}
                to={state.etaTo}
                onFromChange={(etaFrom) => onChange({ etaFrom })}
                onToChange={(etaTo) => onChange({ etaTo })}
              />
            </div>
          </>
        ) : null}
      </div>

      <div className="flex items-center gap-2 border-t border-line bg-surface px-4 py-2.5">
        <button
          type="button"
          onClick={() => setExpanded((value) => !value)}
          aria-expanded={expanded}
          className={classNames(
            'inline-flex items-center gap-1 rounded px-1.5 py-1 text-caption font-medium transition-colors',
            'text-interactive hover:bg-interactive-wash',
          )}
        >
          <Icon
            name="chevron-down"
            size={13}
            className={classNames(
              'transition-transform duration-[var(--duration-fast)] ease-out-expo',
              expanded && 'rotate-180',
            )}
          />
          {expanded ? 'Fewer filters' : 'More filters'}
        </button>

        {activeCount > 0 ? (
          <span className="text-caption text-ink-faint">
            <span className="tabular text-ink-muted">{activeCount}</span> active
          </span>
        ) : null}

        <div className="ml-auto flex items-center gap-2">
          <PlaceholderAction
            reason={
              canExport
                ? undefined
                : 'Export is not part of your role permissions, and the module is not available in the demo environment.'
            }
          >
            <Button icon="download" disabled aria-disabled="true">
              Export
            </Button>
          </PlaceholderAction>

          <Button icon="refresh" onClick={onReset} disabled={activeCount === 0}>
            Reset
          </Button>

          <Button type="submit" variant="primary" icon="search">
            Search
          </Button>
        </div>
      </div>
    </form>
  );
}

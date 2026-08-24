import { EmptyState, Icon } from '@/components/ui';
import { EMPTY_PLACEHOLDER, classNames, formatTimestamp } from '@/lib/format';
import type { OperationLog } from '@/lib/types';
import { DetailPanel } from '../DetailPrimitives';
import { fieldLabel, operationLabel } from '../labels';

/**
 * PRD Sect. 5.2.4 "Audit Trail" - reverse chronological, immutable, three-year
 * retention (PRD Sect. 9).
 *
 * The value change is the point of the entry, so old and new are diffed
 * visually rather than written into a sentence: struck-through old value, then
 * the new one in full weight. Everything else is supporting metadata.
 */
export function AuditTrailTab({
  logs,
  canView,
}: {
  logs: OperationLog[];
  canView: boolean;
}) {
  if (!canView) {
    return (
      <DetailPanel title="Audit Trail">
        <EmptyState
          icon="help"
          title="Audit trail not available for your role"
          description="Viewing operation logs requires the audit trail permission. Ask an operations supervisor if you need access to this order's history."
        />
      </DetailPanel>
    );
  }

  return (
    <DetailPanel
      title="Audit Trail"
      description={`${logs.length} ${logs.length === 1 ? 'entry' : 'entries'} · newest first · retained for 3 years and never edited`}
    >
      {logs.length === 0 ? (
        <EmptyState
          icon="clock"
          title="No operations recorded yet"
          description="Every change to this order will appear here with its operator, field and previous value."
        />
      ) : (
        <ol className="flex flex-col">
          {logs.map((log, index) => (
            <li
              key={log.logId}
              className={classNames(
                'grid grid-cols-[136px_180px_minmax(0,1fr)] items-start gap-5 py-3',
                index > 0 && 'border-t border-line',
              )}
            >
              <div>
                <p className="tabular text-body text-ink">{formatTimestamp(log.operatedAt)}</p>
                <p className="tabular text-caption text-ink-faint">{log.ip}</p>
              </div>

              <div>
                <p className="text-body text-ink">{log.operatorName}</p>
                <p className="text-caption text-ink-muted">{log.operatorRole}</p>
              </div>

              <div className="min-w-0">
                <p className="flex flex-wrap items-baseline gap-x-2">
                  <span className="text-body font-medium text-ink">
                    {operationLabel(log.operationType)}
                  </span>
                  {fieldLabel(log.fieldName) ? (
                    <span className="text-caption text-ink-muted">
                      {fieldLabel(log.fieldName)}
                    </span>
                  ) : null}
                </p>

                {log.oldValue !== null || log.newValue !== null ? (
                  <p className="mt-1 flex flex-wrap items-center gap-2">
                    <span className="tabular rounded-sharp bg-surface-sunken px-1.5 py-0.5 text-caption text-ink-muted line-through decoration-ink-faint">
                      {log.oldValue || EMPTY_PLACEHOLDER}
                    </span>
                    <Icon name="chevron-right" size={12} className="text-ink-faint" />
                    <span className="tabular rounded-sharp bg-interactive-wash px-1.5 py-0.5 text-caption font-medium text-interactive">
                      {log.newValue || EMPTY_PLACEHOLDER}
                    </span>
                  </p>
                ) : null}

                {log.remark ? (
                  <p className="mt-1 whitespace-pre-wrap text-caption text-ink-muted">
                    {log.remark}
                  </p>
                ) : null}
              </div>
            </li>
          ))}
        </ol>
      )}
    </DetailPanel>
  );
}

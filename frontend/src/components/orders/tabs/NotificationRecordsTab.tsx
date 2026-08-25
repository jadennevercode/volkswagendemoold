import { EmptyState } from '@/components/ui';
import { formatTimestamp } from '@/lib/format';
import type { NotificationRecord } from '@/lib/types';
import { DetailPanel } from '../DetailPrimitives';

export function NotificationRecordsTab({
  records,
  canView,
}: {
  records: NotificationRecord[];
  canView: boolean;
}) {
  if (!canView) {
    return (
      <DetailPanel title="Notification Records">
        <EmptyState
          icon="help"
          title="Notification records not available for your role"
          description="Viewing immutable customer-message snapshots requires the audit trail permission."
        />
      </DetailPanel>
    );
  }

  return (
    <DetailPanel
      title="Notification Records"
      description={`${records.length} channel ${records.length === 1 ? 'record' : 'records'} · retained for 3 years · never edited`}
    >
      {records.length === 0 ? (
        <EmptyState
          icon="clock"
          title="No delivery-window notifications recorded"
          description="The first window assignment and no-op writes do not notify. A later real change appears here."
        />
      ) : (
        <ol className="flex flex-col">
          {records.map((record, index) => (
            <li
              key={record.recordId}
              className={`grid grid-cols-[100px_160px_minmax(0,1fr)] gap-5 py-3 ${index > 0 ? 'border-t border-line' : ''}`}
            >
              <div>
                <p className="text-body font-semibold text-ink">{record.channel}</p>
                <p className="text-caption text-ink-faint">{record.recordId}</p>
              </div>
              <div>
                <p className="tabular text-body text-ink">{formatTimestamp(record.sentAt)}</p>
                <p className="text-caption text-ink-faint">Retain until {record.retainedUntil.slice(0, 10)}</p>
              </div>
              <p className="whitespace-pre-wrap text-body text-ink-muted">{record.content}</p>
            </li>
          ))}
        </ol>
      )}
    </DetailPanel>
  );
}

import { Button, Icon, Skeleton, TableSkeleton } from '@/components/ui';

/**
 * Session-level loading and failure states.
 *
 * Both render *inside* the full shell — sidebar, top bar and breadcrumbs stay
 * put. PRD §4.3 forbids blank pages, and a console that vanishes while its
 * session resolves is the same failure with extra steps.
 */

export function ShellLoading() {
  return (
    <div aria-busy="true" aria-label="Loading workspace" className="flex flex-col gap-4">
      <div className="flex items-center justify-between">
        <Skeleton width={190} height={20} />
        <Skeleton width={150} height={28} />
      </div>

      <div className="panel px-4 py-3">
        <div className="flex gap-3">
          {[168, 168, 168, 140, 96].map((width, index) => (
            <Skeleton key={index} width={width} height={28} />
          ))}
        </div>
      </div>

      <div className="panel overflow-hidden">
        <div className="panel-header">
          <Skeleton width={130} height={13} />
          <Skeleton width={80} height={13} />
        </div>
        <TableSkeleton rows={9} columns={[120, 96, 176, 88, 96, 132, 72]} />
      </div>
    </div>
  );
}

export function ShellError({ message }: { message: string }) {
  return (
    <div className="panel mx-auto mt-6 max-w-[560px] p-6">
      <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[var(--color-danger-wash)] text-danger">
        <Icon name="alert" size={18} />
      </span>
      <h1 className="heading-page mt-3">The workspace could not be loaded</h1>
      <p className="mt-1.5 text-body text-ink-muted">{message}</p>
      <p className="mt-3 text-caption text-ink-faint">
        The VOMS order service did not answer. Once it is reachable again, reload the workspace to
        restore your session and data scope.
      </p>
      <div className="mt-5">
        <Button variant="primary" icon="refresh" onClick={() => window.location.reload()}>
          Retry
        </Button>
      </div>
    </div>
  );
}

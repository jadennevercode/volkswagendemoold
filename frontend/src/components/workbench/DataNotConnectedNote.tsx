import { Icon } from '@/components/ui';

/**
 * The one honest sentence on the workbench, centred over the framed dashboard.
 *
 * The layer is pointer-events-none so the panels underneath stay inspectable;
 * only the note itself takes pointer events. A shadow is used here because this
 * is a true overlay — flat surfaces elsewhere layer with borders.
 */
export function DataNotConnectedNote() {
  return (
    <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
      <p
        role="status"
        className="pointer-events-auto flex items-center gap-2.5 rounded-md border border-line bg-canvas px-4 py-2.5 shadow-overlay"
      >
        <Icon name="info" size={16} className="shrink-0 text-interactive" />
        <span className="text-body text-ink">
          Live data is not connected in this demo environment
        </span>
      </p>
    </div>
  );
}

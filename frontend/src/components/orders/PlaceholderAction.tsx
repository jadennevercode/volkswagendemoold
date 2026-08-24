import type { ReactElement, ReactNode } from 'react';
import { Tooltip } from '@/components/ui';

export const DEMO_PLACEHOLDER_MESSAGE = 'This module is not available in the demo environment';

/**
 * Wrapper for an inert control.
 *
 * Two details matter. A `disabled` button dispatches no pointer events, so the
 * hover target has to be a real box around it - `Tooltip` renders its anchor
 * as `display: contents` and would otherwise never see the pointer. And the
 * tooltip waits 400 ms by default, per PRD Sect. 4.3.
 *
 * There is deliberately no click handler: a placeholder must do nothing at
 * all, never an alert and never a "coming soon" dialog.
 */
export function PlaceholderAction({
  reason = DEMO_PLACEHOLDER_MESSAGE,
  children,
}: {
  reason?: ReactNode;
  children: ReactElement;
}) {
  return (
    <Tooltip content={reason} placement="bottom">
      <span className="inline-flex">{children}</span>
    </Tooltip>
  );
}

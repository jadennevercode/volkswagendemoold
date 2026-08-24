import { useCallback, useEffect, useState } from 'react';
import { DEFAULT_EXPANDED_MODULE_IDS } from '@/data/navigation';

/**
 * Sidebar chrome state: icon-collapse plus which modules are expanded.
 *
 * Both are persisted to localStorage so the console remembers how the operator
 * left it — an enterprise tool that forgets its own chrome reads as a mock.
 * Storage access is guarded because a locked-down browser profile must not be
 * able to take the shell down.
 */

const COLLAPSED_KEY = 'voms.demo.sidebar.collapsed';
const EXPANDED_KEY = 'voms.demo.sidebar.expanded';

export interface SidebarState {
  collapsed: boolean;
  toggleCollapsed: () => void;
  expandedIds: readonly string[];
  isExpanded: (moduleId: string) => boolean;
  /** Second-level list open/close. Works for placeholder modules too — PRD §4.3. */
  toggleModule: (moduleId: string) => void;
  /** Idempotent open, used when a route or an icon-mode click reveals a module. */
  openModule: (moduleId: string) => void;
  /** Icon mode → full mode with one module revealed. */
  expandSidebarWithModule: (moduleId: string) => void;
}

function readCollapsed(): boolean {
  try {
    return window.localStorage.getItem(COLLAPSED_KEY) === '1';
  } catch {
    return false;
  }
}

function readExpanded(): string[] {
  try {
    const raw = window.localStorage.getItem(EXPANDED_KEY);
    if (!raw) return [...DEFAULT_EXPANDED_MODULE_IDS];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [...DEFAULT_EXPANDED_MODULE_IDS];
    return parsed.filter((entry): entry is string => typeof entry === 'string');
  } catch {
    return [...DEFAULT_EXPANDED_MODULE_IDS];
  }
}

function persist(key: string, value: string): void {
  try {
    window.localStorage.setItem(key, value);
  } catch {
    /* storage unavailable — chrome state simply stops surviving reloads */
  }
}

export function useSidebarState(): SidebarState {
  const [collapsed, setCollapsed] = useState(readCollapsed);
  const [expandedIds, setExpandedIds] = useState<string[]>(readExpanded);

  useEffect(() => {
    persist(COLLAPSED_KEY, collapsed ? '1' : '0');
  }, [collapsed]);

  useEffect(() => {
    persist(EXPANDED_KEY, JSON.stringify(expandedIds));
  }, [expandedIds]);

  const toggleCollapsed = useCallback(() => {
    setCollapsed((value) => !value);
  }, []);

  const toggleModule = useCallback((moduleId: string) => {
    setExpandedIds((current) =>
      current.includes(moduleId)
        ? current.filter((id) => id !== moduleId)
        : [...current, moduleId],
    );
  }, []);

  // Returning the identical array when nothing changes keeps route-driven
  // auto-expansion from re-rendering the tree on every navigation.
  const openModule = useCallback((moduleId: string) => {
    setExpandedIds((current) => (current.includes(moduleId) ? current : [...current, moduleId]));
  }, []);

  const expandSidebarWithModule = useCallback(
    (moduleId: string) => {
      setCollapsed(false);
      openModule(moduleId);
    },
    [openModule],
  );

  const isExpanded = useCallback(
    (moduleId: string) => expandedIds.includes(moduleId),
    [expandedIds],
  );

  return {
    collapsed,
    toggleCollapsed,
    expandedIds,
    isExpanded,
    toggleModule,
    openModule,
    expandSidebarWithModule,
  };
}

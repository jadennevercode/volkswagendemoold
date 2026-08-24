import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import { api, setActiveRole } from '@/lib/apiClient';
import type { Dictionaries, RoleCode, Session } from '@/lib/types';

interface SessionState {
  session: Session | null;
  dictionaries: Dictionaries | null;
  loading: boolean;
  error: string | null;
  /** Demo-only identity switch; the server re-derives data scope from it. */
  switchRole: (role: RoleCode) => void;
  /** Re-fetch session + dictionaries, for retry after a failed load. */
  refresh: () => void;
}

const SessionContext = createContext<SessionState | null>(null);

const ROLE_STORAGE_KEY = 'voms.demo.role';

export function SessionProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [dictionaries, setDictionaries] = useState<Dictionaries | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [role, setRole] = useState<RoleCode | null>(() => {
    const stored = window.localStorage.getItem(ROLE_STORAGE_KEY);
    return (stored as RoleCode | null) ?? null;
  });
  const [reloadToken, setReloadToken] = useState(0);

  useEffect(() => {
    setActiveRole(role);
  }, [role]);

  useEffect(() => {
    let cancelled = false;
    setActiveRole(role);
    setLoading(true);
    setError(null);

    Promise.all([api.getSession(), api.getDictionaries()])
      .then(([nextSession, nextDictionaries]) => {
        if (cancelled) return;
        setSession(nextSession);
        setDictionaries(nextDictionaries);
      })
      .catch((cause: unknown) => {
        if (cancelled) return;
        setError(cause instanceof Error ? cause.message : 'Unable to load the workspace.');
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [role, reloadToken]);

  const switchRole = useCallback((next: RoleCode) => {
    window.localStorage.setItem(ROLE_STORAGE_KEY, next);
    setRole(next);
  }, []);

  const refresh = useCallback(() => setReloadToken((token) => token + 1), []);

  const value = useMemo<SessionState>(
    () => ({ session, dictionaries, loading, error, switchRole, refresh }),
    [session, dictionaries, loading, error, switchRole, refresh],
  );

  return <SessionContext.Provider value={value}>{children}</SessionContext.Provider>;
}

export function useSession(): SessionState {
  const context = useContext(SessionContext);
  if (!context) throw new Error('useSession must be used within <SessionProvider>');
  return context;
}

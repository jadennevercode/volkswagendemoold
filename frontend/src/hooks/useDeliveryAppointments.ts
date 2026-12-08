import { useCallback, useEffect, useRef, useState } from 'react';
import { ApiError, api } from '@/lib/apiClient';
import type { DeliveryAppointmentDashboard } from '@/lib/types';

export interface DeliveryAppointmentsResult {
  data: DeliveryAppointmentDashboard | null;
  loading: boolean;
  error: string | null;
  refresh: () => void;
}

function toMessage(cause: unknown): string {
  if (cause instanceof ApiError) return cause.message;
  if (cause instanceof Error) return cause.message;
  return 'The dashboard could not be loaded.';
}

/** Loads the delivery-appointment tiles for the signed-in viewer. Errors are surfaced, never swallowed. */
export function useDeliveryAppointments(): DeliveryAppointmentsResult {
  const [data, setData] = useState<DeliveryAppointmentDashboard | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [nonce, setNonce] = useState(0);
  const generation = useRef(0);

  useEffect(() => {
    const current = ++generation.current;
    setLoading(true);
    setError(null);

    api
      .getDeliveryAppointments()
      .then((response) => {
        if (current !== generation.current) return;
        setData(response);
      })
      .catch((cause: unknown) => {
        if (current !== generation.current) return;
        setData(null);
        setError(toMessage(cause));
      })
      .finally(() => {
        if (current === generation.current) setLoading(false);
      });
  }, [nonce]);

  const refresh = useCallback(() => setNonce((value) => value + 1), []);

  return { data, loading, error, refresh };
}

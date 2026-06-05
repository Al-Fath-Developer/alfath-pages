'use client';

import { useState, useEffect, useCallback } from 'react';
import { apiClient } from './api-client';

interface UseApiState<T> {
  data: T | null;
  isLoading: boolean;
  error: string | null;
  refetch: () => void;
}

export function useApi<T = unknown>(
  url: string | null,
  options?: { skip?: boolean },
): UseApiState<T> {
  const [data, setData] = useState<T | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [trigger, setTrigger] = useState(0);

  const refetch = useCallback(() => setTrigger((t) => t + 1), []);

  useEffect(() => {
    if (!url || options?.skip) {
      setIsLoading(false);
      return;
    }

    let cancelled = false;
    setIsLoading(true);
    setError(null);

    apiClient(url)
      .then(async (res) => {
        if (cancelled) return;
        if (!res.ok) {
          const body = await res.json().catch(() => ({}));
          throw new Error(body.message || `HTTP ${res.status}`);
        }
        const json = await res.json();
        if (!cancelled) setData(json as T);
      })
      .catch((err: Error) => {
        if (!cancelled) setError(err.message || 'Terjadi kesalahan');
      })
      .finally(() => {
        if (!cancelled) setIsLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [url, options?.skip, trigger]);

  return { data, isLoading, error, refetch };
}

export function useMutate<T = unknown>(): {
  mutate: (url: string, options?: RequestInit) => Promise<T>;
  isLoading: boolean;
  error: string | null;
  data: T | null;
} {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [data, setData] = useState<T | null>(null);

  const mutate = useCallback(
    async (url: string, options?: RequestInit): Promise<T> => {
      setIsLoading(true);
      setError(null);
      try {
        const res = await apiClient(url, options);
        const json = await res.json();
        if (!res.ok) throw new Error(json.message || `HTTP ${res.status}`);
        setData(json as T);
        return json as T;
      } catch (err: unknown) {
        const msg =
          err instanceof Error ? err.message : 'Terjadi kesalahan';
        setError(msg);
        throw err;
      } finally {
        setIsLoading(false);
      }
    },
    [],
  );

  return { mutate, isLoading, error, data };
}

import { useCallback, useEffect, useMemo, useState } from "react";

import { request } from "../lib/api";

export interface UseApiResult<T> {
  data: T | null;
  error: Error | null;
  isLoading: boolean;
  retry: () => void;
}

interface ApiState<T> {
  requestKey: { path: string | null; retryCount: number };
  data: T | null;
  error: Error | null;
}

export function useApi<T>(path: string | null): UseApiResult<T> {
  const [retryCount, setRetryCount] = useState(0);
  const requestKey = useMemo(() => ({ path, retryCount }), [path, retryCount]);
  const [state, setState] = useState<ApiState<T>>(() => ({
    requestKey,
    data: null,
    error: null,
  }));

  useEffect(() => {
    if (path === null) {
      return;
    }

    const controller = new AbortController();

    request<T>(path, { signal: controller.signal })
      .then((data) => {
        if (!controller.signal.aborted) {
          setState({ requestKey, data, error: null });
        }
      })
      .catch((error: unknown) => {
        if (controller.signal.aborted) {
          return;
        }

        setState({
          requestKey,
          data: null,
          error: error instanceof Error ? error : new Error("The request failed."),
        });
      });

    return () => controller.abort();
  }, [path, requestKey]);

  const retry = useCallback(() => setRetryCount((count) => count + 1), []);
  const hasCurrentResult = state.requestKey === requestKey;

  return {
    data: hasCurrentResult ? state.data : null,
    error: hasCurrentResult ? state.error : null,
    isLoading: path !== null && !hasCurrentResult,
    retry,
  };
}

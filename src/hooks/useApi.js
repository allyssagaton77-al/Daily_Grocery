import { useCallback, useEffect, useRef, useState } from 'react';

/**
 * Runs an API fetcher with a real AbortController and clean lifecycle handling.
 * `deps` behaves like useEffect deps; `enabled: false` skips the request (offline).
 */
export function useApi(fetcher, deps = [], { enabled = true, initialData = null } = {}) {
  const [data, setData] = useState(initialData);
  const [loading, setLoading] = useState(enabled);
  const [error, setError] = useState(null);
  const fetcherRef = useRef(fetcher);
  fetcherRef.current = fetcher;

  const reload = useCallback(({ silent = false } = {}) => {
    if (!enabled) {
      setLoading(false);
      return;
    }
    const controller = new AbortController();
    if (!silent) setLoading(true);
    setError(null);
    fetcherRef
      .current(controller.signal)
      .then((result) => setData(result))
      .catch((err) => {
        if (err?.name !== 'AbortError') setError(err);
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });
    return () => controller.abort();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [enabled, ...deps]);

  useEffect(() => {
    const abort = reload();
    return () => abort?.();
  }, [reload]);

  return { data, loading, error, reload, setData };
}

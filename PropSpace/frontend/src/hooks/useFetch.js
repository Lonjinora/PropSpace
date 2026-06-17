import { useEffect, useState, useCallback } from 'react';

/**
 * Generic data-fetching hook that exposes loading/error/data states and
 * cancels in-flight requests on unmount to avoid memory leaks and state
 * updates on dead components.
 *
 * @param {(signal: AbortSignal) => Promise<any>} fetcher
 * @param {Array} deps - re-run when these change
 */
export function useFetch(fetcher, deps = []) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [reloadFlag, setReloadFlag] = useState(0);

  const refetch = useCallback(() => setReloadFlag((n) => n + 1), []);

  useEffect(() => {
    const controller = new AbortController();
    let active = true;

    setLoading(true);
    setError(null);

    fetcher(controller.signal)
      .then((result) => {
        if (active) setData(result);
      })
      .catch((err) => {
        // Ignore aborts triggered by the cleanup below.
        if (controller.signal.aborted) return;
        if (active) setError(err);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    // Cleanup: abort the request and stop further state updates.
    return () => {
      active = false;
      controller.abort();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [...deps, reloadFlag]);

  return { data, loading, error, refetch, setData };
}

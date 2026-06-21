// src/hooks/useFetch.js
// Generic data-fetching hook used by every management page's list view.
// Keeps components free of repetitive loading/error boilerplate.

import { useState, useEffect, useCallback } from "react";

/**
 * useFetch(fetcherFn, deps)
 *
 * @param {function} fetcherFn - async function returning { success, data, message }
 * @param {array} deps - dependency array; refetches when these change
 *
 * Returns { data, loading, error, refetch }
 */
export const useFetch = (fetcherFn, deps = []) => {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await fetcherFn();
      if (response?.success) {
        setData(response.data ?? []);
      } else {
        setError(response?.message || "Failed to load data");
      }
    } catch (err) {
      setError(err.message || "Something went wrong");
    } finally {
      setLoading(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);

  useEffect(() => {
    load();
  }, [load]);

  return { data, loading, error, refetch: load, setData };
};

export default useFetch;

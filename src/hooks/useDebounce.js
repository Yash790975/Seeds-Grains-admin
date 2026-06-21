// src/hooks/useDebounce.js
// Delays updating a value until the input has stopped changing for `delay` ms.
// Used for search boxes to avoid filtering on every keystroke.

import { useState, useEffect } from "react";

export const useDebounce = (value, delay = 300) => {
  const [debounced, setDebounced] = useState(value);

  useEffect(() => {
    const timer = setTimeout(() => setDebounced(value), delay);
    return () => clearTimeout(timer);
  }, [value, delay]);

  return debounced;
};

export default useDebounce;

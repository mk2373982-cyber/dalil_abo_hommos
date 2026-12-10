import { useEffect, useState } from 'react';

/**
 * Delays propagating rapid state updates (such as search input keystrokes) by `delayMs`
 * to prevent expensive filtering or re-renders on every character typed.
 * Clearing to an empty string resets immediately for snappy UX.
 */
export function useDebouncedValue<T>(value: T, delayMs = 400): T {
  const [debounced, setDebounced] = useState<T>(value);

  useEffect(() => {
    if (typeof value === 'string' && value.length === 0) {
      setDebounced(value);
      return;
    }

    const timer = window.setTimeout(() => {
      setDebounced(value);
    }, delayMs);

    return () => window.clearTimeout(timer);
  }, [value, delayMs]);

  return debounced;
}

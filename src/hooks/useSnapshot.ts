import { useEffect, useState } from 'react';

const repository = 'https://raw.githubusercontent.com/dragmakex/alxstai.com/main/';

/**
 * Starts from the bundled snapshot, then swaps in newer same-origin API data
 * or the latest repository snapshot. `pick` must be stable: it decides whether
 * the fetched copy replaces the current one.
 */
export function useSnapshot<T>(path: string, bundled: T, pick: (latest: unknown, current: T) => T) {
  const [snapshot, setSnapshot] = useState(bundled);

  useEffect(() => {
    let stopped = false;
    let request: AbortController | undefined;
    const refresh = async () => {
      request?.abort();
      const current = new AbortController();
      request = current;
      const timeout = setTimeout(() => current.abort(), 15_000);
      try {
        const source = path.startsWith('/') ? path : repository + path;
        const response = await fetch(source, { signal: current.signal, cache: 'no-store' });
        if (!response.ok) throw new Error('Snapshot unavailable');
        const latest: unknown = await response.json();
        if (!stopped) setSnapshot(current => pick(latest, current));
      } catch {
        // Keep the last good snapshot without displaying refresh diagnostics.
      } finally {
        clearTimeout(timeout);
      }
    };
    void refresh();
    const interval = setInterval(refresh, 3_600_000);
    return () => {
      stopped = true;
      clearInterval(interval);
      request?.abort();
    };
  }, [path, pick]);

  return snapshot;
}

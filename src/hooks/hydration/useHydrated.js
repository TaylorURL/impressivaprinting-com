import { useSyncExternalStore } from 'react';

const never = () => () => {};

/**
 * False while the prerendered markup is being matched, true right after. Anything read from
 * this browser or today's date waits for true, or the first render differs from the file.
 */
export function useHydrated() {
  return useSyncExternalStore(
    never,
    () => true,
    () => false,
  );
}

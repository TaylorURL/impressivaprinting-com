import { useRef } from 'react';

// Runs one person's saves one after another, so a second edit made while the first is still
// saving waits its turn and wins.
export function useSaveQueue() {
  const last = useRef(Promise.resolve());
  const enqueue = useRef((work) => {
    const next = last.current.then(work);
    last.current = next.catch(() => {});
    return next;
  });
  return enqueue.current;
}

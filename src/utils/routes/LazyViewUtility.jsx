import { lazy, useState } from 'react';
import { withBuildRefresh } from '@/services/routes/ChunkRecoveryService.js';

/**
 * A view in its own chunk that draws at once when `preload` has already run. React.lazy always
 * suspends on its first render, which would drop prerendered markup for the loading state.
 */
export function lazyView(loader) {
  let Loaded = null;
  const load = withBuildRefresh(loader);
  const preload = async () => {
    const module = await load();
    Loaded = module.default;
    return module;
  };
  const Lazy = lazy(preload);

  function View() {
    // Pinned for the life of the page: swapping one for the other would remount the view.
    const [Shown] = useState(() => Loaded || Lazy);
    return <Shown />;
  }
  View.preload = preload;
  return View;
}

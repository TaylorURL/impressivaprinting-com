// Matches the page header's shape and size so nothing jumps; change it with that header.
// The bars stay hidden for 300ms, so a page that loads from cache never flashes them.
export default function RouteFallback({ className = '', panel = false }) {
  if (panel) {
    return (
      <div className={`w-full ${className}`} aria-busy="true" data-placeholder="route">
        <div className="mx-auto min-h-[332px] max-w-[1400px] px-5 pt-16 sm:px-8">
          <div className="animate-deferred-in space-y-4" aria-hidden="true">
            <div className="h-3 w-32 bg-paper-100/8" />
            <div className="h-16 w-3/4 bg-paper-100/8 sm:h-20" />
            <div className="h-4 w-full max-w-xl bg-paper-100/8" />
            <div className="h-4 w-2/3 max-w-md bg-paper-100/8" />
          </div>
        </div>
        <span className="sr-only" role="status" aria-live="polite">
          Loading
        </span>
      </div>
    );
  }

  return (
    <div className={`w-full ${className}`} aria-busy="true" data-placeholder="route">
      <section data-skeleton="hero" className="border-b border-paper-100/10 bg-ink-950">
        <div className="mx-auto max-w-[1400px] px-5 pb-8 pt-8 sm:px-8 sm:pb-10 sm:pt-12">
          <div className="animate-deferred-in" aria-hidden="true">
            <div data-skeleton="meta" className="h-4 w-32 bg-paper-100/8" />
            <div data-skeleton="headline" className="mt-3 h-12 w-full bg-paper-100/8 sm:h-[68px]" />
            <div data-skeleton="lead" className="mt-4 h-7 w-full max-w-xl bg-paper-100/8" />
          </div>
        </div>
        <div className="colorbar h-2" aria-hidden="true" />
      </section>
      <span className="sr-only" role="status" aria-live="polite">
        Loading
      </span>
    </div>
  );
}

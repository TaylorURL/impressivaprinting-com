// Shown while a view waits on the database; sized like the list it becomes
// so the layout doesn't jump when data lands.
export function PanelLoading({ label = 'Loading…' }) {
  return (
    <div
      className="rounded-lg border border-dashed border-paper-100/15 px-5 py-9 text-center"
      role="status"
      aria-live="polite"
    >
      <span className="spec text-[10px] uppercase tracking-[0.2em] text-paper-100/40">
        <span className="mr-2 inline-block h-1.5 w-1.5 animate-bar-pulse rounded-full bg-flare align-middle" />
        {label}
      </span>
    </div>
  );
}

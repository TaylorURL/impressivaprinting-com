// Shown when a read against the database fails outright.
export function PanelError({ message, onRetry }) {
  return (
    <div className="rounded-lg border border-flare/30 bg-flare/5 px-5 py-9 text-center">
      <p className="text-[13px] text-paper-100/75">{message || 'Could not load this view.'}</p>
      {onRetry ? (
        <button
          onClick={onRetry}
          className="pressable mt-3 rounded-md border border-paper-100/15 bg-ink-850 px-3 py-2 text-xs font-600 text-paper-100/80 transition-colors hover:border-paper-100/30 hover:text-paper-100"
        >
          Try Again
        </button>
      ) : null}
    </div>
  );
}

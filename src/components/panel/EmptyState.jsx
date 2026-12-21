export function EmptyState({ title, body, children }) {
  return (
    <div className="rounded-lg border border-dashed border-paper-100/15 px-5 py-9 text-center">
      <p className="text-[13px] text-paper-100/80">{title}</p>
      {body ? <p className="mx-auto mt-1 max-w-sm text-xs text-paper-100/80">{body}</p> : null}
      {children ? <div className="mt-4">{children}</div> : null}
    </div>
  );
}

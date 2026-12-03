// Key/value rows. Each item is `{ k, value }`; a null or undefined value drops
// its row and an empty string renders as a dash.
export function SpecList({ items }) {
  const rows = items.filter((item) => item.value !== undefined && item.value !== null);
  return (
    <dl>
      {rows.map((item) => (
        <div
          key={item.k}
          className="flex items-baseline justify-between gap-4 border-b border-paper-100/8 py-2 last:border-b-0"
        >
          <dt className="shrink-0 text-xs text-paper-100/45">{item.k}</dt>
          <dd className="min-w-0 text-right text-[13px] text-paper-100/85">
            {item.value === '' ? '-' : item.value}
          </dd>
        </div>
      ))}
    </dl>
  );
}

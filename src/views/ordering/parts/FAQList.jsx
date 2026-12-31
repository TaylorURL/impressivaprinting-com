import { Plus } from 'lucide-react';

export default function FAQList({ items }) {
  return (
    <div className="border-t border-ink-950/20">
      {items.map((item) => (
        <details key={item.q} className="group border-b border-ink-950/20">
          <summary className="flex list-none items-center justify-between gap-4 py-4 font-head text-lg font-700 text-ink-950 [&::-webkit-details-marker]:hidden">
            {item.q}
            <Plus
              className="h-5 w-5 shrink-0 text-flare-deep transition-transform group-open:rotate-45"
              aria-hidden
            />
          </summary>
          <p className="max-w-3xl pb-5 text-base leading-relaxed text-ink-950/80">{item.a}</p>
        </details>
      ))}
    </div>
  );
}

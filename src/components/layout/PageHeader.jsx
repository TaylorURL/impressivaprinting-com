import { WRAP } from '@constants/layout/LayoutConstants.js';
import { PrintMarks } from '@components/ui/PrintMarks.jsx';

// `title` and `accent` split the heading so the accent half takes the brand red.
export default function PageHeader({ kicker, title, accent, lead, children }) {
  return (
    <section className="border-b border-paper-100/10 bg-ink-950">
      <div className={`${WRAP} pb-8 pt-8 sm:pb-10 sm:pt-12`}>
        <span className="kicker text-paper-100/80">{kicker}</span>
        <h1 className="display mt-3 text-5xl leading-[0.95] text-paper-100 sm:text-7xl">
          {title} {accent ? <span className="text-flare">{accent}</span> : null}
        </h1>
        {lead ? (
          <p className="mt-4 max-w-2xl text-lg leading-relaxed text-paper-100/85">{lead}</p>
        ) : null}
        {children}
      </div>
      <PrintMarks className="h-2" />
    </section>
  );
}

import Reveal from '@components/motion/Reveal.jsx';
import PageHeader from '@components/layout/PageHeader.jsx';
import { WRAP } from '@constants/layout/LayoutConstants.js';

// `effective` is the date the wording took force, fixed to the text rather than to the current year.
export default function LegalPage({ kicker, effective, title, accent, intro, children }) {
  return (
    <>
      <PageHeader kicker={`${kicker}, effective ${effective}`} title={title} accent={accent} />

      <section className="skip-offscreen relative bg-paper-50 text-ink-950">
        <div className={`relative ${WRAP} max-w-[68ch] space-y-8 py-10 sm:py-14`}>
          <Reveal className="space-y-4 text-lg leading-relaxed text-ink-950/75">
            <p>{intro}</p>
          </Reveal>
          {children}
        </div>
      </section>
    </>
  );
}

export function LegalSection({ title, children }) {
  return (
    <Reveal className="space-y-4">
      <h2 className="display text-3xl text-ink-950">{title}</h2>
      {children}
    </Reveal>
  );
}

export function LegalText({ children }) {
  return <p className="text-base leading-relaxed text-ink-950/75">{children}</p>;
}

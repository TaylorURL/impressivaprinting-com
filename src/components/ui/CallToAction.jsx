import { WRAP } from '@constants/layout/LayoutConstants.js';
import ContactButtons from '@components/ui/ContactButtons.jsx';

export default function CallToAction({
  title = "Let's Print It.",
  body = 'Send your artwork or a rough idea and we will price the job. No account needed.',
  service,
}) {
  return (
    <section className="border-t border-paper-100/10 bg-ink-950">
      <div
        className={`${WRAP} flex flex-col items-start justify-between gap-6 py-12 sm:py-16 lg:flex-row lg:items-center`}
      >
        <div>
          <h2 className="display text-4xl text-paper-100 sm:text-6xl">{title}</h2>
          <p className="mt-3 max-w-xl text-lg text-paper-100/85">{body}</p>
        </div>
        <ContactButtons service={service} className="shrink-0" />
      </div>
    </section>
  );
}

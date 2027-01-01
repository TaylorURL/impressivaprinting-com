import { useSearchParams } from 'react-router-dom';
import { serviceById } from '@utils/services/ServiceUtility.js';
import { SITE } from '@constants/site/SiteConstants.js';
import { WRAP } from '@constants/layout/LayoutConstants.js';
import { useHydrated } from '@hooks/hydration/useHydrated.js';
import { rememberedService } from '@/services/quotes/QuoteRequestService.js';
import PageHeader from '@components/layout/PageHeader.jsx';
import QuoteForm from '@views/quotes/parts/QuoteForm.jsx';

export default function QuoteView() {
  const [params] = useSearchParams();
  const hydrated = useHydrated();
  const service = hydrated
    ? serviceById(params.get('service')) || serviceById(rememberedService())
    : null;

  return (
    <>
      <PageHeader
        kicker="Free Quote"
        title="Get a"
        accent="Quote"
        lead="Tell us about the job and we will send you a price. No account needed."
      />
      <section className="bg-paper-50 text-ink-950">
        <div className={`relative ${WRAP} grid gap-10 py-8 sm:py-12 lg:grid-cols-[1fr_320px]`}>
          <QuoteForm
            key={hydrated ? 'ready' : 'arriving'}
            ready={hydrated}
            initialService={service?.id}
          />
          <aside className="self-start border border-ink-950/20 bg-white p-6 text-base leading-relaxed text-ink-950/85">
            <h2 className="font-head text-xl font-800 text-ink-950">Prefer to Talk?</h2>
            <a
              href={SITE.phoneHref}
              className="mt-2 inline-block py-1 text-xl font-700 text-flare-deep"
            >
              {SITE.phone}
            </a>
            <p className="break-words">
              <a href={`mailto:${SITE.email}`} className="inline-block py-1 underline">
                {SITE.email}
              </a>
            </p>
            <p className="mt-2">{SITE.address}</p>
            <p className="mt-2">{SITE.hoursLine}</p>
          </aside>
        </div>
      </section>
    </>
  );
}

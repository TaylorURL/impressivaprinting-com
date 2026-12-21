import { Clock, Mail, MapPin, Phone } from 'lucide-react';
import { SITE } from '@constants/site/SiteConstants.js';
import { WRAP } from '@constants/layout/LayoutConstants.js';
import Button from '@components/ui/Button.jsx';
import ContactButtons from '@components/ui/ContactButtons.jsx';
import PageHeader from '@components/layout/PageHeader.jsx';
import SocialSection from '@components/social/SocialSection.jsx';

const BIG_LINK = 'inline-block py-1 text-xl font-700 text-ink-950 hover:text-flare-deep';

function Row({ icon: Icon, title, children }) {
  return (
    <div className="flex gap-4 border-b border-ink-950/20 py-4">
      <Icon className="mt-1 h-6 w-6 shrink-0 text-flare-deep" aria-hidden />
      <div className="min-w-0">
        <h2 className="text-base font-600 text-ink-950/75">{title}</h2>
        {children}
      </div>
    </div>
  );
}

export default function ContactView() {
  return (
    <>
      <PageHeader
        kicker="Contact"
        title="Visit or"
        accent="Call Us"
        lead="Stop by the shop in Pasadena, call, or send the quote form with your artwork."
      >
        <ContactButtons className="mt-6" />
      </PageHeader>

      <section className="bg-paper-50 text-ink-950">
        <div className={`${WRAP} grid gap-8 py-8 sm:py-12 lg:grid-cols-[1fr_1.4fr]`}>
          <div>
            <Row icon={Phone} title="Phone">
              <a href={SITE.phoneHref} className={BIG_LINK}>
                {SITE.phone}
              </a>
            </Row>
            <Row icon={Mail} title="Email">
              <a href={`mailto:${SITE.email}`} className={`${BIG_LINK} break-words`}>
                {SITE.email}
              </a>
            </Row>
            <Row icon={MapPin} title="Address">
              <p className="py-1 text-xl font-700">{SITE.address}</p>
              <Button
                href={SITE.directionsUrl}
                target="_blank"
                rel="noreferrer"
                variant="outline-ink"
                size="md"
                className="mt-2"
              >
                Get Directions
              </Button>
            </Row>
            <Row icon={Clock} title="Hours">
              <dl className="py-1 text-lg">
                {SITE.hours.map((row) => (
                  <div key={row.days} className="flex justify-between gap-8">
                    <dt>{row.days}</dt>
                    <dd className="font-700">{row.time}</dd>
                  </div>
                ))}
              </dl>
            </Row>
          </div>
          <iframe
            title="Map to Impressiva Printing"
            src={SITE.mapEmbedUrl}
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
            allowFullScreen
            className="h-[380px] w-full border border-ink-950/20 lg:h-full lg:min-h-[480px]"
          />
        </div>
      </section>

      <SocialSection />
    </>
  );
}

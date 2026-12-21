import { ArrowUpRight, Star } from 'lucide-react';
import { GOOGLE_RATING, REVIEWS } from '@constants/reviews/ReviewConstants.js';
import { SITE } from '@constants/site/SiteConstants.js';
import { WRAP } from '@constants/layout/LayoutConstants.js';
import SectionHeading from '@components/ui/SectionHeading.jsx';

function Stars() {
  return (
    <span className="flex gap-0.5 text-flare" role="img" aria-label="5 out of 5 stars">
      {[1, 2, 3, 4, 5].map((n) => (
        <Star key={n} className="h-5 w-5 fill-current" aria-hidden />
      ))}
    </span>
  );
}

export default function ReviewSection() {
  return (
    <section className="border-t border-paper-100/10 bg-ink-950">
      <div className={`${WRAP} py-14 sm:py-20`}>
        <SectionHeading kicker="Google Reviews" title="What Customers Say" tone="ink">
          <a
            href={SITE.listingUrl}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1.5 text-base font-600 text-paper-100 hover:text-flare"
          >
            {GOOGLE_RATING} on Google, read all reviews <ArrowUpRight className="h-4 w-4" />
          </a>
        </SectionHeading>
        <div className="mt-8 grid gap-4 lg:grid-cols-3">
          {REVIEWS.map((review) => (
            <figure
              key={review.name}
              className="flex flex-col border border-paper-100/15 bg-ink-900 p-6"
            >
              <Stars />
              <blockquote className="mt-4 flex-1 text-base leading-relaxed text-paper-100">
                {review.text}
              </blockquote>
              <figcaption className="mt-4 text-base font-600 text-paper-100/85">
                {review.name}
              </figcaption>
            </figure>
          ))}
        </div>
      </div>
    </section>
  );
}

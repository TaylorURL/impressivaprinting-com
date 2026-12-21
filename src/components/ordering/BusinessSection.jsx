import { Check } from 'lucide-react';
import { WRAP } from '@constants/layout/LayoutConstants.js';
import ContactButtons from '@components/ui/ContactButtons.jsx';
import SectionHeading from '@components/ui/SectionHeading.jsx';

const POINTS = [
  'Shirts, polos, hats and jackets with one matching logo',
  'Print and embroidery in the same order',
  'Mixed sizes, listed by size on the quote form',
  'Signs, window graphics and business cards to match',
];

export default function BusinessSection() {
  return (
    <section className="bg-paper-50 text-ink-950">
      <div className={`${WRAP} py-12 sm:py-16`}>
        <SectionHeading kicker="For Businesses" title="Uniforms & Bulk Apparel" tone="paper" />
        <div className="mt-6 grid gap-8 lg:grid-cols-2 lg:items-start">
          <div>
            <p className="max-w-xl text-lg leading-relaxed text-ink-950/85">
              Outfit the whole crew in one order. Tell us how many people you have, the sizes and
              where the logo goes, and we will quote it together.
            </p>
            <ContactButtons service="company-uniforms" tone="paper" className="mt-6" />
          </div>
          <ul className="space-y-3">
            {POINTS.map((point) => (
              <li key={point} className="flex gap-3 text-lg leading-snug text-ink-950/90">
                <Check className="mt-0.5 h-5 w-5 shrink-0 text-flare-deep" aria-hidden />
                {point}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}

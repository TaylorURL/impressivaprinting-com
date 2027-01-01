import { WRAP } from '@constants/layout/LayoutConstants.js';
import BusinessSection from '@components/ordering/BusinessSection.jsx';
import CallToAction from '@components/ui/CallToAction.jsx';
import PageHeader from '@components/layout/PageHeader.jsx';
import Picture from '@components/ui/Picture.jsx';
import ReviewSection from '@components/reviews/ReviewSection.jsx';
import SectionHeading from '@components/ui/SectionHeading.jsx';

const EQUIPMENT = [
  {
    image: '/shop/embroidery-machine',
    title: 'Embroidery Machine',
    body: 'Stitches logos on shirts, polos and jackets, from a small chest logo to a full back.',
    alt: 'HappyJapan embroidery machine stitching a Texas Choice logo',
  },
  {
    image: '/shop/hat-machine',
    title: 'Hat Embroidery',
    body: 'A curved frame holds each hat so the logo goes straight onto the front, side or back.',
    alt: 'Navy hat mounted on an embroidery machine',
  },
  {
    image: '/shop/roland-printer',
    title: 'Large-Format Printer',
    body: 'Prints stickers, decals, window graphics and banners in full color.',
    alt: 'Roland large-format printer running a roll of stickers',
  },
];

export default function AboutView() {
  return (
    <>
      <PageHeader
        kicker="About Us"
        title="Family-Owned in"
        accent="Pasadena"
        lead="Screen printing, embroidery, signs and engraving from a local family shop."
      />

      <section className="bg-paper-50 text-ink-950">
        <div
          className={`${WRAP} grid gap-8 py-10 sm:py-14 lg:grid-cols-2 lg:items-center lg:gap-14`}
        >
          <figure>
            <Picture
              src="/shop/shop-team"
              alt="Silvia Sanchez and a customer holding a sign in front of the shop's hat wall"
              width="988"
              height="718"
              sizes="(min-width: 1024px) 640px, 100vw"
              eager
              priority
              className="h-auto w-full"
            />
            <figcaption className="mt-2 text-base text-ink-950/75">
              Silvia Sanchez with a member of Los Impostores de Nuevo León at the shop.
            </figcaption>
          </figure>
          <div className="space-y-4 text-lg leading-relaxed text-ink-950/85">
            <h2 className="display text-4xl text-ink-950 sm:text-5xl">Meet the Shop</h2>
            <p>
              Impressiva Printing is a family-owned, woman-owned and Latino-owned business run by
              Silvia Sanchez on South Houston Road in Pasadena, Texas.
            </p>
            <p>
              We print and embroider for auto shops, trucking and lawn care companies, musicians and
              truck brands. Some bring a finished logo. Others bring an idea, and we draw it for
              them.
            </p>
            <p>
              Come by and look through the hats and shirts, feel the fabrics and talk about your
              design in person. The shop is open Monday to Friday from 9 AM to 6 PM and Saturday
              from 10 AM to 2 PM.
            </p>
          </div>
        </div>
      </section>

      <section className="border-t border-paper-100/10 bg-ink-950">
        <div className={`${WRAP} py-10 sm:py-14`}>
          <SectionHeading kicker="Inside the Shop" title="Our Equipment" tone="ink" />
          <div className="mt-8 grid gap-6 sm:grid-cols-3">
            {EQUIPMENT.map((item) => (
              <div key={item.title}>
                <Picture
                  src={item.image}
                  alt={item.alt}
                  width="800"
                  height="1000"
                  sizes="(min-width: 640px) 420px, 100vw"
                  className="aspect-square w-full object-cover"
                />
                <h3 className="mt-3 font-head text-xl font-700 text-paper-100">{item.title}</h3>
                <p className="mt-1 text-base leading-relaxed text-paper-100/85">{item.body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <BusinessSection />
      <ReviewSection />
      <CallToAction />
    </>
  );
}

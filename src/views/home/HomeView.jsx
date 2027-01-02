import { Link } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';
import { ROUTES } from '@constants/routes/RouteConstants.js';
import { SITE } from '@constants/site/SiteConstants.js';
import { WRAP } from '@constants/layout/LayoutConstants.js';
import { useProjects } from '@hooks/projects/useProjects.js';
import BusinessSection from '@components/ordering/BusinessSection.jsx';
import CallToAction from '@components/ui/CallToAction.jsx';
import ContactButtons from '@components/ui/ContactButtons.jsx';
import OrderSteps from '@components/ordering/OrderSteps.jsx';
import Picture from '@components/ui/Picture.jsx';
import ProjectGallery from '@components/projects/ProjectGallery.jsx';
import ReviewSection from '@components/reviews/ReviewSection.jsx';
import SectionHeading from '@components/ui/SectionHeading.jsx';
import ServiceGrid from '@components/services/ServiceGrid.jsx';
import SocialSection from '@components/social/SocialSection.jsx';
import { PrintMarks } from '@components/ui/PrintMarks.jsx';

const RECENT_COUNT = 6;

function Hero() {
  return (
    <section className="relative border-b border-paper-100/10 bg-ink-950">
      <div
        className={`${WRAP} grid items-center gap-8 pb-10 pt-6 sm:pt-10 lg:grid-cols-[1.05fr_1fr] lg:gap-12 lg:pb-14`}
      >
        <div>
          <h1 className="display text-[2.6rem] leading-[1.02] text-paper-100 sm:text-6xl xl:text-7xl">
            Custom Screen Printing, Embroidery &amp; Signs in{' '}
            <span className="text-flare">Pasadena, TX.</span>
          </h1>
          <p className="mt-4 max-w-xl text-lg leading-relaxed text-paper-100/85">{SITE.blurb}</p>
          <ContactButtons className="mt-6" />
          <p className="mt-4 text-base text-paper-100/85">
            <a href={SITE.phoneHref} className="hover:text-flare">
              {SITE.phone}
            </a>{' '}
            · <span>{SITE.hoursLine}</span>
          </p>
        </div>
        <div className="grid grid-cols-[1.55fr_1fr] gap-2 sm:gap-3">
          <div className="row-span-2 aspect-[4/5]">
            <Picture
              src="/shop/hero-shirt"
              alt="Moro LS Swaps shirt printed by Impressiva Printing"
              width="800"
              height="1000"
              sizes="(min-width: 1024px) 400px, 60vw"
              eager
              priority
              className="h-full w-full object-cover"
            />
          </div>
          <div className="relative overflow-hidden">
            <Picture
              src="/shop/hero-embroidery"
              alt="Audio Addictions logo being stitched on an embroidery machine"
              width="800"
              height="600"
              sizes="(min-width: 1024px) 260px, 38vw"
              eager
              className="absolute inset-0 h-full w-full object-cover"
            />
          </div>
          <div className="relative overflow-hidden">
            <Picture
              src="/shop/hero-hat"
              alt="Custom hat being embroidered in the Pasadena shop"
              width="800"
              height="600"
              sizes="(min-width: 1024px) 260px, 38vw"
              eager
              className="absolute inset-0 h-full w-full object-cover"
            />
          </div>
        </div>
      </div>
      <PrintMarks className="h-2" />
    </section>
  );
}

function RecentWork({ projects }) {
  return (
    <section className="bg-ink-950">
      <div className={`${WRAP} py-12 sm:py-16`}>
        <SectionHeading kicker="Portfolio" title="Recent Work" tone="ink">
          <Link to={ROUTES.work} className="inline-flex items-center gap-1 hover:text-flare">
            See All Work <ArrowUpRight className="h-4 w-4" />
          </Link>
        </SectionHeading>
        <div className="mt-8">
          <ProjectGallery projects={projects.slice(0, RECENT_COUNT)} tone="ink" crop />
        </div>
      </div>
    </section>
  );
}

function Services({ covers }) {
  return (
    <section className="skip-offscreen bg-paper-50 text-ink-950">
      <div className={`${WRAP} py-12 sm:py-16`}>
        <SectionHeading kicker="Services" title="What We Make" tone="paper" />
        <div className="mt-8">
          <ServiceGrid covers={covers} />
        </div>
      </div>
    </section>
  );
}

function Ordering() {
  return (
    <section className="skip-offscreen bg-ink-950">
      <div className={`${WRAP} py-12 sm:py-16`}>
        <SectionHeading kicker="How to Order" title="From Idea to Pickup" tone="ink">
          <Link to={ROUTES.ordering} className="inline-flex items-center gap-1 hover:text-flare">
            Common Questions <ArrowUpRight className="h-4 w-4" />
          </Link>
        </SectionHeading>
        <div className="mt-8">
          <OrderSteps />
        </div>
      </div>
    </section>
  );
}

export default function HomeView() {
  const { projects, covers } = useProjects();
  return (
    <>
      <Hero />
      <RecentWork projects={projects} />
      <Services covers={covers} />
      <Ordering />
      <BusinessSection />
      <ReviewSection />
      <SocialSection />
      <CallToAction />
    </>
  );
}

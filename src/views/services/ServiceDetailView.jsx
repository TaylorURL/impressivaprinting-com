import { useEffect } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Check } from 'lucide-react';
import { ROUTES } from '@constants/routes/RouteConstants.js';
import { servicePath } from '@utils/routes/RouteUtility.js';
import { SERVICES } from '@constants/services/ServiceConstants.js';
import { serviceById, serviceImage } from '@utils/services/ServiceUtility.js';
import { SITE } from '@constants/site/SiteConstants.js';
import { WRAP } from '@constants/layout/LayoutConstants.js';
import { rememberService } from '@/services/quotes/QuoteRequestService.js';
import { useProjects } from '@hooks/projects/useProjects.js';
import CallToAction from '@components/ui/CallToAction.jsx';
import ContactButtons from '@components/ui/ContactButtons.jsx';
import NotFoundView from '@views/errors/NotFoundView.jsx';
import ProjectGallery from '@components/projects/ProjectGallery.jsx';
import ProjectPhoto from '@components/projects/ProjectPhoto.jsx';
import SectionHeading from '@components/ui/SectionHeading.jsx';
import { PrintMarks } from '@components/ui/PrintMarks.jsx';

function PointList({ title, items }) {
  return (
    <div>
      <h2 className="font-head text-xl font-800 text-ink-950">{title}</h2>
      <ul className="mt-3 space-y-2.5">
        {items.map((item) => (
          <li key={item} className="flex gap-3 text-lg leading-snug text-ink-950/85">
            <Check className="mt-0.5 h-5 w-5 shrink-0 text-flare-deep" aria-hidden />
            {item}
          </li>
        ))}
      </ul>
    </div>
  );
}

export default function ServiceDetailView() {
  const { serviceId } = useParams();
  const service = serviceById(serviceId);
  const { projects, covers } = useProjects();

  useEffect(() => {
    if (service) rememberService(service.id);
  }, [service]);

  if (!service) return <NotFoundView />;

  const cover = covers[service.id];
  const examples = projects.filter(
    (project) =>
      project.service === service.id && project !== cover && project.category !== 'artwork',
  );

  return (
    <>
      <section className="border-b border-paper-100/10 bg-ink-950">
        <div
          className={`${WRAP} grid items-center gap-8 pb-10 pt-6 sm:pt-10 lg:grid-cols-[1.2fr_1fr] lg:gap-14`}
        >
          <div>
            <nav aria-label="Breadcrumb" className="text-base text-paper-100/85">
              <Link to={ROUTES.products} className="hover:text-flare">
                Services
              </Link>{' '}
              / <span aria-current="page">{service.name}</span>
            </nav>
            <h1 className="display mt-4 text-5xl leading-[0.98] text-paper-100 sm:text-7xl">
              {service.name} <span className="text-flare">in Pasadena, TX</span>
            </h1>
            <p className="mt-5 max-w-xl text-lg leading-relaxed text-paper-100/85">
              {service.intro}
            </p>
            <ContactButtons service={service.id} className="mt-6" />
          </div>
          <ProjectPhoto
            photo={
              cover ? cover.photo : { src: serviceImage(service.id), width: 800, height: 1000 }
            }
            alt={cover ? cover.title : service.alt}
            sizes="(min-width: 1024px) 560px, 100vw"
            eager
            priority
            className="aspect-[4/5] max-h-[620px] w-full object-cover"
          />
        </div>
        <PrintMarks className="h-2" />
      </section>

      <section className="bg-paper-50 text-ink-950">
        <div className={`${WRAP} grid gap-8 py-10 sm:py-14 md:grid-cols-3`}>
          <PointList title="Good For" items={service.uses} />
          <PointList title="Options" items={service.options} />
          <div>
            <h2 className="font-head text-xl font-800 text-ink-950">Where We Work</h2>
            <p className="mt-3 text-lg leading-relaxed text-ink-950/85">
              Our shop is at <span>{SITE.address}</span>. We take {service.name.toLowerCase()}{' '}
              orders from {SITE.areas}.
            </p>
          </div>
        </div>
      </section>

      {examples.length ? (
        <section className="border-t border-paper-100/10 bg-ink-950">
          <div className={`${WRAP} py-10 sm:py-14`}>
            <SectionHeading kicker="Finished Orders" title="Recent Examples" tone="ink" />
            <div className="mt-8">
              <ProjectGallery projects={examples} tone="ink" crop />
            </div>
          </div>
        </section>
      ) : null}

      <section className="bg-paper-50 text-ink-950">
        <div className={`${WRAP} py-10 sm:py-14`}>
          <h2 className="font-head text-xl font-800">Other Services</h2>
          <ul className="mt-4 flex flex-wrap gap-2">
            {SERVICES.filter((other) => other.id !== service.id).map((other) => (
              <li key={other.id}>
                <Link
                  to={servicePath(other.id)}
                  className="inline-flex min-h-11 items-center border border-ink-950/30 px-4 text-base font-600 text-ink-950 hover:border-flare-deep hover:text-flare-deep"
                >
                  {other.name}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <CallToAction service={service.id} />
    </>
  );
}

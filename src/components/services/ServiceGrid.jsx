import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { SERVICES } from '@constants/services/ServiceConstants.js';
import { ROUTES } from '@constants/routes/RouteConstants.js';
import ServiceCard from '@components/services/ServiceCard.jsx';

export default function ServiceGrid({ covers = {}, eagerCount = 0 }) {
  return (
    <div className="grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4">
      {SERVICES.map((service, i) => (
        <ServiceCard
          key={service.id}
          service={service}
          cover={covers[service.id]}
          eager={i < eagerCount}
        />
      ))}
      <Link
        to={ROUTES.quote}
        className="flex flex-col justify-between bg-flare-deep p-4 text-white transition-colors hover:bg-flare hover:text-white sm:p-6"
      >
        <span className="display text-2xl sm:text-4xl">Need Something Else?</span>
        <span className="mt-4 text-sm leading-snug sm:text-base">
          Describe it and we will tell you if we can make it.
          <span className="mt-3 flex items-center gap-1.5 font-700">
            Get a Free Quote <ArrowRight className="h-4 w-4" aria-hidden />
          </span>
        </span>
      </Link>
    </div>
  );
}

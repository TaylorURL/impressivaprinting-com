import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { projectAlt } from '@utils/projects/ProjectUtility.js';
import { servicePath } from '@utils/routes/RouteUtility.js';
import { serviceImage } from '@utils/services/ServiceUtility.js';
import ProjectPhoto from '@components/projects/ProjectPhoto.jsx';

const PHOTO_SIZE = { width: 800, height: 1000 };

export default function ServiceCard({ service, cover, eager = false }) {
  return (
    <Link
      to={servicePath(service.id)}
      className="group flex h-full flex-col border border-ink-950/15 bg-white transition-colors hover:border-flare"
    >
      <span className="block overflow-hidden bg-ink-900">
        <ProjectPhoto
          photo={cover ? cover.photo : { src: serviceImage(service.id), ...PHOTO_SIZE }}
          alt={cover ? projectAlt(cover) : service.alt}
          eager={eager}
          sizes="(min-width: 1024px) 330px, 50vw"
          className="aspect-square w-full object-cover transition-transform duration-500 ease-editorial group-hover:scale-[1.03]"
        />
      </span>
      <span className="flex flex-1 flex-col p-3 sm:p-5">
        <span className="font-head text-base font-800 leading-tight text-ink-950 sm:text-xl">
          {service.name}
        </span>
        <span className="mt-1.5 text-sm leading-snug text-ink-950/75 sm:text-base">
          {service.blurb}
        </span>
        <span className="mt-auto inline-flex items-center gap-1.5 pt-3 text-sm font-700 text-flare-deep sm:text-base">
          See Details <ArrowRight className="h-4 w-4" aria-hidden />
        </span>
      </span>
    </Link>
  );
}

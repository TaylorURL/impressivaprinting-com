import { useEffect, useRef } from 'react';
import { ArrowRight, ChevronLeft, ChevronRight, X } from 'lucide-react';
import { projectAlt } from '@constants/projects/ProjectConstants.js';
import { quotePath } from '@constants/routes/RouteConstants.js';
import { serviceName } from '@constants/services/ServiceConstants.js';
import Button from '@components/ui/Button.jsx';
import ProjectPhoto from '@components/projects/ProjectPhoto.jsx';

const CONTROL =
  'grid h-11 w-11 shrink-0 place-items-center border border-white/25 bg-ink-950 text-white hover:border-flare';

function Frame({ photo, alt, caption }) {
  return (
    <figure className="flex min-h-0 min-w-0 flex-1 flex-col items-center justify-center">
      <ProjectPhoto
        photo={photo}
        alt={alt}
        sizes="(min-width: 1024px) 800px, 100vw"
        className="max-h-[68dvh] w-auto max-w-full object-contain"
      />
      {caption ? (
        <figcaption className="mt-3 text-sm font-600 text-paper-100/85">{caption}</figcaption>
      ) : null}
    </figure>
  );
}

export default function ProjectLightbox({ projects, index, onChange, onClose }) {
  const dialog = useRef(null);
  const project = projects[index];
  const step = (by) => onChange((index + by + projects.length) % projects.length);

  // showModal keeps the keyboard inside the dialog and closes it on Escape.
  useEffect(() => {
    const el = dialog.current;
    el.showModal();
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = '';
      el.close();
    };
  }, []);

  const onKeyDown = (event) => {
    if (event.key === 'ArrowRight') step(1);
    if (event.key === 'ArrowLeft') step(-1);
  };

  return (
    <dialog
      ref={dialog}
      onKeyDown={onKeyDown}
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      onClick={(event) => event.target === dialog.current && onClose()}
      aria-label={projectAlt(project)}
      className="m-0 h-dvh max-h-none w-screen max-w-none bg-ink-950/95 p-0 text-paper-100"
    >
      <div className="flex min-h-full flex-col p-4 sm:p-6">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2 className="font-head text-xl font-700 text-white">{project.title}</h2>
            <p className="text-base text-paper-100/85">
              {[project.client, serviceName(project.service)].filter(Boolean).join(' · ')}
            </p>
          </div>
          <button type="button" onClick={onClose} className={CONTROL} aria-label="Close">
            <X className="h-5 w-5" />
          </button>
        </div>

        <div
          key={project.id}
          className="flex flex-1 flex-col items-center justify-center gap-6 py-4 lg:flex-row"
        >
          {project.artwork ? (
            <Frame
              photo={project.artwork}
              alt={`Artwork for ${project.title}`}
              caption="The Artwork"
            />
          ) : null}
          <Frame
            photo={project.photo}
            alt={projectAlt(project)}
            caption={project.artwork ? 'The Finished Product' : ''}
          />
        </div>

        <div className="flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => step(-1)}
            className={CONTROL}
            aria-label="Previous Project"
          >
            <ChevronLeft className="h-5 w-5" />
          </button>
          <Button to={quotePath(project.service)} variant="flare" size="md">
            Get a Quote Like This <ArrowRight className="h-4 w-4" />
          </Button>
          <button
            type="button"
            onClick={() => step(1)}
            className={CONTROL}
            aria-label="Next Project"
          >
            <ChevronRight className="h-5 w-5" />
          </button>
        </div>
      </div>
    </dialog>
  );
}

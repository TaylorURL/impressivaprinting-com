import { Maximize2 } from 'lucide-react';
import { projectAlt } from '@utils/projects/ProjectUtility.js';
import ProjectPhoto from '@components/projects/ProjectPhoto.jsx';

const TONES = {
  ink: { title: 'text-paper-100', client: 'text-paper-100/80', border: 'border-paper-100/15' },
  paper: { title: 'text-ink-950', client: 'text-ink-950/75', border: 'border-ink-950/15' },
};

export default function ProjectTile({
  project,
  onOpen,
  tone = 'paper',
  crop = false,
  eager = false,
}) {
  const colors = TONES[tone];
  return (
    <button
      type="button"
      onClick={onOpen}
      aria-label={`Enlarge ${projectAlt(project)}`}
      className="group block w-full text-left"
    >
      <span className={`relative block overflow-hidden border bg-ink-900 ${colors.border}`}>
        <ProjectPhoto
          photo={project.photo}
          alt={projectAlt(project)}
          eager={eager}
          sizes="(min-width: 1024px) 420px, (min-width: 640px) 50vw, 50vw"
          className={`w-full transition-transform duration-500 ease-editorial group-hover:scale-[1.03] ${
            crop ? 'aspect-[4/5] object-cover' : 'h-auto'
          }`}
        />
        <span
          className="absolute bottom-2 right-2 grid h-9 w-9 place-items-center bg-ink-950/80 text-white"
          aria-hidden
        >
          <Maximize2 className="h-4 w-4" />
        </span>
        {project.artwork ? (
          <span className="absolute left-2 top-2 bg-ink-950/80 px-2 py-1 text-sm font-600 text-white">
            Artwork + Product
          </span>
        ) : null}
      </span>
      <span
        className={`mt-3 block font-head text-base font-700 leading-snug sm:text-lg ${colors.title}`}
      >
        {project.title}
      </span>
      <span className={`mt-0.5 block text-sm sm:text-base ${colors.client}`}>{project.client}</span>
    </button>
  );
}

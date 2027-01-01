import { useState } from 'react';
import ProjectLightbox from '@components/projects/ProjectLightbox.jsx';
import ProjectTile from '@components/projects/ProjectTile.jsx';

// `crop` gives an even grid; without it each photo keeps its own shape in columns.
export default function ProjectGallery({
  projects,
  tone = 'paper',
  crop = false,
  eagerFirst = false,
}) {
  const [open, setOpen] = useState(-1);
  return (
    <>
      <div
        className={
          crop
            ? 'grid grid-cols-2 gap-x-3 gap-y-6 sm:gap-x-5 lg:grid-cols-3'
            : 'columns-2 gap-3 sm:gap-5 lg:columns-3'
        }
      >
        {projects.map((project, i) => (
          <div key={project.id} className={crop ? '' : 'mb-6 break-inside-avoid'}>
            <ProjectTile
              project={project}
              tone={tone}
              crop={crop}
              eager={eagerFirst && i === 0}
              onOpen={() => setOpen(i)}
            />
          </div>
        ))}
      </div>
      {open >= 0 && projects[open] ? (
        <ProjectLightbox
          projects={projects}
          index={open}
          onChange={setOpen}
          onClose={() => setOpen(-1)}
        />
      ) : null}
    </>
  );
}

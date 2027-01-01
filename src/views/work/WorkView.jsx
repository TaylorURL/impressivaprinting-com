import { useState } from 'react';
import { ARTWORK_CATEGORY, PROJECT_CATEGORIES } from '@constants/projects/ProjectConstants.js';
import { WRAP } from '@constants/layout/LayoutConstants.js';
import { useProjects } from '@hooks/projects/useProjects.js';
import CallToAction from '@components/ui/CallToAction.jsx';
import PageHeader from '@components/layout/PageHeader.jsx';
import ProjectGallery from '@components/projects/ProjectGallery.jsx';

const FILTERS = [{ id: 'all', label: 'All' }, ...PROJECT_CATEGORIES, ARTWORK_CATEGORY];

export default function WorkView() {
  const [filter, setFilter] = useState('all');
  const { projects } = useProjects();
  const shown =
    filter === 'all' ? projects : projects.filter((project) => project.category === filter);

  return (
    <>
      <PageHeader
        kicker="Portfolio"
        title="Our"
        accent="Work"
        lead="Finished orders from our shop, and the artwork we draw for them. Tap a picture to enlarge it."
      />
      <section className="bg-paper-50 text-ink-950">
        <div className={`${WRAP} py-8 sm:py-12`}>
          <div className="mb-6 flex flex-wrap gap-2" role="group" aria-label="Filter projects">
            {FILTERS.map((item) => (
              <button
                key={item.id}
                type="button"
                aria-pressed={filter === item.id}
                onClick={() => setFilter(item.id)}
                className={`min-h-11 border px-4 text-base font-600 transition-colors ${
                  filter === item.id
                    ? 'border-flare-deep bg-flare-deep text-white'
                    : 'border-ink-950/30 text-ink-950 hover:border-flare-deep hover:text-flare-deep'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>
          <ProjectGallery key={filter} projects={shown} eagerFirst />
        </div>
      </section>
      <CallToAction />
    </>
  );
}

import { useState } from 'react';
import { PROJECT_CATEGORIES } from '@constants/projects/ProjectConstants.js';
import { SERVICES } from '@constants/services/ServiceConstants.js';
import { serviceName } from '@utils/services/ServiceUtility.js';
import { CARD_CLASS, FIELD, LABEL } from '@constants/panel/PanelConstants.js';
import {
  addProject,
  listUploadedProjects,
  removeProject,
  setServiceCover,
} from '@/services/projects/ProjectAdminService.js';
import { useStoreQuery } from '@hooks/store/useStoreQuery.js';
import { plural } from '@utils/format/FormatUtility.js';
import PanelPage from '@components/panel/PanelPage.jsx';
import { EmptyState } from '@components/panel/EmptyState.jsx';
import { PanelButton } from '@components/panel/PanelButton.jsx';
import { PanelCard } from '@components/panel/PanelCard.jsx';
import { PanelError } from '@components/panel/PanelError.jsx';
import { PanelLoading } from '@components/panel/PanelLoading.jsx';

const EMPTY = { title: '', client: '', category: 'apparel', service: 'screen-printing' };
const PHOTO_TYPES = 'image/jpeg,image/png,image/webp';
const PICKER = `${FIELD} file:mr-3 file:border-0 file:bg-paper-100/10 file:px-3 file:py-1.5 file:text-paper-100`;

function AddProjectForm({ onAdded }) {
  const [values, setValues] = useState(EMPTY);
  const [isCover, setIsCover] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const bind = (key) => ({
    value: values[key],
    onChange: (event) => setValues((current) => ({ ...current, [key]: event.target.value })),
    className: FIELD,
  });

  const submit = async (event) => {
    event.preventDefault();
    const form = event.currentTarget;
    setSaving(true);
    setError('');
    try {
      await addProject({
        ...values,
        isCover,
        photo: form.elements.photo.files[0],
        artwork: form.elements.artwork.files[0],
      });
      form.reset();
      setValues(EMPTY);
      setIsCover(false);
      onAdded();
    } catch (problem) {
      setError(problem.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <PanelCard title="Add a Project">
      <form onSubmit={submit} className="grid gap-4 sm:grid-cols-2">
        <label className={LABEL}>
          Title
          <input
            type="text"
            required
            maxLength={120}
            placeholder="Embroidered Work Shirt"
            {...bind('title')}
          />
        </label>
        <label className={LABEL}>
          Customer
          <input type="text" maxLength={120} placeholder="Customer name" {...bind('client')} />
        </label>
        <label className={LABEL}>
          Category
          <select {...bind('category')}>
            {PROJECT_CATEGORIES.map((item) => (
              <option key={item.id} value={item.id} className="bg-ink-900">
                {item.label}
              </option>
            ))}
          </select>
        </label>
        <label className={LABEL}>
          Service page
          <select {...bind('service')}>
            {SERVICES.map((item) => (
              <option key={item.id} value={item.id} className="bg-ink-900">
                {item.name}
              </option>
            ))}
          </select>
        </label>
        <label className={LABEL}>
          Photo of the finished product
          <input type="file" name="photo" required accept={PHOTO_TYPES} className={PICKER} />
        </label>
        <label className={LABEL}>
          Artwork (optional, shown beside the photo)
          <input type="file" name="artwork" accept={PHOTO_TYPES} className={PICKER} />
        </label>
        <label className="flex items-center gap-3 text-sm text-paper-100/85 sm:col-span-2">
          <input
            type="checkbox"
            checked={isCover}
            onChange={(event) => setIsCover(event.target.checked)}
            className="h-5 w-5 accent-flare"
          />
          Use as the main picture for this service
        </label>
        {error ? (
          <p role="alert" className="text-sm text-flare sm:col-span-2">
            {error}
          </p>
        ) : null}
        <PanelButton type="submit" disabled={saving} className="sm:justify-self-start">
          {saving ? 'Uploading' : 'Add to Portfolio'}
        </PanelButton>
      </form>
    </PanelCard>
  );
}

function ProjectRow({ project, onChanged }) {
  const [confirming, setConfirming] = useState(false);
  const [error, setError] = useState('');

  const run = async (work) => {
    setError('');
    try {
      await work();
      onChanged();
    } catch (problem) {
      setError(problem.message);
    }
  };

  return (
    <li className={`${CARD_CLASS} overflow-hidden`}>
      <img
        src={project.photo.url}
        alt={project.title}
        width={project.photo.width}
        height={project.photo.height}
        loading="lazy"
        className="aspect-square w-full object-cover"
      />
      <div className="space-y-3 p-4">
        <div>
          <p className="text-base font-600 text-paper-100">{project.title}</p>
          <p className="text-sm text-paper-100/80">
            {[project.client, serviceName(project.service)].filter(Boolean).join(' · ')}
          </p>
        </div>
        <label className="flex items-center gap-3 text-sm text-paper-100/85">
          <input
            type="checkbox"
            checked={project.isCover}
            onChange={(event) => run(() => setServiceCover(project, event.target.checked))}
            className="h-5 w-5 accent-flare"
          />
          Main picture for {serviceName(project.service)}
        </label>
        <div className="flex flex-wrap gap-2">
          {confirming ? (
            <>
              <PanelButton
                type="button"
                size="sm"
                onClick={() => run(() => removeProject(project))}
              >
                Delete Project
              </PanelButton>
              <PanelButton
                type="button"
                size="sm"
                variant="outline"
                onClick={() => setConfirming(false)}
              >
                Keep
              </PanelButton>
            </>
          ) : (
            <PanelButton
              type="button"
              size="sm"
              variant="outline"
              onClick={() => setConfirming(true)}
            >
              Delete
            </PanelButton>
          )}
        </div>
        {error ? (
          <p role="alert" className="text-sm text-flare">
            {error}
          </p>
        ) : null}
      </div>
    </li>
  );
}

export default function AdminPortfolioView() {
  const { data, loading, error, reload } = useStoreQuery(listUploadedProjects, []);

  if (!data) {
    return (
      <PanelPage title="Portfolio">
        {loading ? <PanelLoading /> : <PanelError message={error} onRetry={reload} />}
      </PanelPage>
    );
  }

  return (
    <PanelPage title="Portfolio" meta={`${data.length} ${plural(data.length, 'upload')}`}>
      <div className="space-y-6">
        <AddProjectForm onAdded={reload} />
        {data.length ? (
          <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {data.map((project) => (
              <ProjectRow key={project.id} project={project} onChanged={reload} />
            ))}
          </ul>
        ) : (
          <EmptyState
            title="No uploaded projects."
            body="Projects added here appear first on the home page and in Our Work."
          />
        )}
      </div>
    </PanelPage>
  );
}

import { useEffect, useMemo, useState } from 'react';
import { loadUploadedProjects, withBuiltIn } from '@/services/projects/ProjectService.js';

export function useProjects() {
  const [uploaded, setUploaded] = useState([]);

  useEffect(() => {
    let active = true;
    loadUploadedProjects().then((rows) => active && setUploaded(rows));
    return () => {
      active = false;
    };
  }, []);

  return useMemo(
    () => ({
      projects: withBuiltIn(uploaded),
      // Service id to the uploaded photo staff chose for it.
      covers: Object.fromEntries(
        uploaded.filter((project) => project.isCover).map((project) => [project.service, project]),
      ),
    }),
    [uploaded],
  );
}

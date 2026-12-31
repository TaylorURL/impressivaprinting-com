export const projectAlt = (project) =>
  project.client ? `${project.title} for ${project.client}` : project.title;

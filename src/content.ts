import data from "virtual:portfolio";
import config from "./content/config.json";
export { config };
export const { site, profile, projects, skills, demos } = data;
export type Section = keyof typeof config.enabled;
export function visible(key: Section): boolean {
  if (!config.enabled[key]) return false;
  switch (key) {
    case "hero":
      return site.title.some(Boolean);
    case "featured_projects":
      return overviewProjects.length > 0;
    case "project_library":
      return projects.length > 0;
    case "about_me":
      return (
        !!profile &&
        Object.entries(profile).some(
          ([k, v]) =>
            k !== "publication" && (Array.isArray(v) ? v.length : !!v),
        )
      );
    case "automation_lab":
      return demos.length > 0;
    case "technical_stack":
      return skills.length > 0;
    case "contact":
      return !!site.contact;
    default:
      return !!site.lists[key]?.length;
  }
}
export function accessibleProject(p: (typeof projects)[number]) {
  return config.enabled.project_library || (p.publication === "published" && p.featured && config.enabled.featured_projects);
}

export const overviewProjects = projects.filter(p => p.publication === "published" && accessibleProject(p));
export const reportingSlug = "context-engine";
export const heroProject = projects.find(p => p.slug === reportingSlug && accessibleProject(p))
  ?? projects.find(accessibleProject);

export const publishedProjects = projects.filter(p => p.publication === "published" && accessibleProject(p));

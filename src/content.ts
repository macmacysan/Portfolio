import site from "./content/site.json";
import config from "./content/config.json";
export { site, config };
export type Section = keyof typeof config.enabled;
export type Project = {
  title: string;
  category: string;
  summary: string;
  order: number;
  featured: boolean;
  figure: string;
};
const metadata = import.meta.glob<Project>("./content/projects/*.json", {
  eager: true,
  import: "default",
});
const bodies = import.meta.glob<string>("./content/projects/*.md", {
  eager: true,
  query: "?raw",
  import: "default",
});
export const projects = Object.entries(metadata)
  .map(([path, project]) => ({
    ...project,
    slug: path.split("/").pop()!.replace(".json", ""),
    body: bodies[path.replace(/\.json$/, ".md")],
  }))
  .sort((a, b) => a.order - b.order);
export function visible(key: Section) {
  if (!config.enabled[key]) return false;
  switch (key) {
    case "hero":
      return site.title.some(Boolean);
    case "featured_projects":
      return projects.some((p) => p.featured);
    case "project_library":
      return projects.length > 0;
    case "about_me":
      return Boolean(site.about.trim());
    case "automation_lab":
      return site.demos.some((d) => d.steps.length);
    case "contact":
      return Boolean(site.contact.trim());
    default:
      return Boolean(site.lists[key].length);
  }
}

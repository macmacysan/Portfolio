import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { Marked } from "marked";
import { z } from "zod";
import {
  configSchema,
  siteSchema,
  projectSchema,
  profileSchema,
  skillSchema,
  demoSchema,
  safeUrl,
} from "./schema.mjs";
const markdown = new Marked({
  gfm: true,
  renderer: {
    html({ text }) {
      return text
        .replaceAll("&", "&amp;")
        .replaceAll("<", "&lt;")
        .replaceAll(">", "&gt;");
    },
    link(token) {
      if (!safeUrl(token.href) && !/^#[\w-]+$/.test(token.href))
        return this.parser.parseInline(token.tokens);
      return false;
    },
    image(token) {
      if (!safeUrl(token.href)) return "";
      return false;
    },
  },
});
export function readContent(production, dir = "src/content") {
  const read = (file, schema) => {
    try {
      return schema.parse(JSON.parse(readFileSync(join(dir, file), "utf8")));
    } catch (e) {
      throw new Error(file + " — " + e.message);
    }
  };
  const config = read("config.json", configSchema),
    site = read("site.json", siteSchema);
  const preview =
    config.publishingMode === "preview" ||
    (config.publishingMode === "auto" && !production);
  const included = (r) => preview || r.publication === "published";
  const profile = read("profile.json", profileSchema);
  const skills = read("skills.json", z.array(skillSchema)),
    demos = read("demos.json", z.array(demoSchema));
  const files = readdirSync(join(dir, "projects"));
  for (const f of files.filter((f) => f.endsWith(".md")))
    if (!files.includes(f.replace(/\.md$/, ".json")))
      throw Error("Orphan case study: " + f);
  const projects = files
    .filter((f) => f.endsWith(".json"))
    .map((f) => {
      if (!/^[a-z0-9]+(?:-[a-z0-9]+)*\.json$/.test(f))
        throw Error("Invalid project slug: " + f);
      const p = read("projects/" + f, projectSchema),
        slug = f.slice(0, -5);
      const body = readFileSync(join(dir, "projects", slug + ".md"), "utf8");
      return { ...p, slug, html: included(p) ? markdown.parse(body) : "" };
    })
    .sort((a, b) => a.order - b.order || a.slug.localeCompare(b.slug));
  for (const skill of skills)
    for (const slug of skill.relatedProjects)
      if (!projects.some((p) => p.slug === slug))
        throw Error("Unknown related project: " + slug);
  for (const list of [skills, demos])
    if (new Set(list.map((r) => r.name)).size !== list.length)
      throw Error("Duplicate skill or demo name");
  for (const n of config.navigation)
    if (!(n.target in config.enabled))
      throw Error("Unknown navigation target: " + n.target);
  const special = [
    "featured_projects",
    "project_library",
    "automation_lab",
    "about_me",
    "technical_stack",
    "contact",
  ];
  for (const k of Object.keys(config.enabled))
    if (
      k !== "hero" &&
      (!site.sections[k] || (!special.includes(k) && !(k in site.lists)))
    )
      throw Error("Missing section content: " + k);
  for (const k of Object.keys(site.lists))
    site.lists[k] = site.lists[k].filter(included);
  if (!preview) {
    site.contentLabel = "";
    if (site.introPublication !== "published") site.intro = "";
  }
  const selectedProjects = projects.filter(included);
  const publicSlugs = new Set(selectedProjects.map((p) => p.slug));
  return {
    preview,
    site,
    profile: included(profile) ? profile : null,
    projects: selectedProjects,
    skills: skills
      .filter(included)
      .map((s) => ({
        ...s,
        relatedProjects: s.relatedProjects.filter((slug) =>
          publicSlugs.has(slug),
        ),
      })),
    demos: demos.filter(included),
  };
}

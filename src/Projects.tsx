import { useState } from "react";
import { projects, visible, reportingSlug } from "./content";
import type { Project } from "./types";
import { ReportingExample } from "./components";
import { ProjectFigure } from "./Figures";
function Artwork({ p }: { p: Project }) {
  return p.cover ? (
    <img src={p.cover.src} alt={p.cover.alt} loading="lazy" />
  ) : p.figure ? (
    <ProjectFigure kind={p.figure} />
  ) : null;
}
export function ProjectShowcase({ featured = false }: { featured?: boolean }) {
  const [q, search] = useState(""),
    [category, setCategory] = useState(""),
    [status, setStatus] = useState(""),
    [sort, setSort] = useState("editorial");
  const matches = projects.filter(
    (p) =>
      (!featured || p.featured) &&
      (!category || p.category === category) &&
      (!status || p.status === status) &&
      [
        p.title,
        p.summary,
        p.category,
        p.classification,
        p.status,
        ...p.technologies,
        ...p.integrations,
      ]
        .join(" ")
        .toLowerCase()
        .includes(q.trim().toLowerCase()),
  );
  if (sort === "az" || sort === "za")
    matches.sort(
      (a, b) => a.title.localeCompare(b.title) * (sort === "az" ? 1 : -1),
    );
  function options(k: "category" | "status") {
    return [...new Set(projects.map((p) => p[k]).filter(Boolean))]
      .sort()
      .map((v) => <option key={v}>{v}</option>);
  }
  return (
    <div>
      {!featured && projects.length > 6 && (
        <div className="filters">
          <label>
            Search projects
            <input
              type="search"
              value={q}
              onChange={(e) => search(e.target.value)}
            />
          </label>
          <label>
            Category
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
            >
              <option value="">All categories</option>
              {options("category")}
            </select>
          </label>
          <label>
            Status
            <select value={status} onChange={(e) => setStatus(e.target.value)}>
              <option value="">All statuses</option>
              {options("status")}
            </select>
          </label>
          <label>
            Sort
            <select value={sort} onChange={(e) => setSort(e.target.value)}>
              <option value="editorial">Editorial order</option>
              <option value="az">Title A–Z</option>
              <option value="za">Title Z–A</option>
            </select>
          </label>
        </div>
      )}
      {!featured && (
        <p role="status">
          {matches.length
            ? matches.length + " projects"
            : "No matching projects."}
        </p>
      )}
      {matches.map((p, i) => (
        <a className="project" href={"#/project/" + p.slug} key={p.slug}>
          
          {featured && (p.cover || p.figure) && (
            <div className="thumbnail">
              <Artwork p={p} />
            </div>
          )}
          <div>
            {p.category && <small>{p.category}</small>}
            <h3>{p.title}</h3>
            {p.summary && <p>{p.summary}</p>}<span className="projectAction">Read the case study ↗</span>
          </div>
          <span className="arrow">↗</span>
        </a>
      ))}
    </div>
  );
}
export function ProjectCaseStudy({ project: p }: { project: Project }) {
  const details = [
    ["Classification", p.classification],
    ["Status", p.status],
    ["Complexity", p.complexity],
    ["Technologies", p.technologies.join(", ")],
    ["Integrations", p.integrations.join(", ")],
  ].filter(([, v]) => v);
  const links = [
    { label: "GitHub", url: p.github },
    { label: "Demo", url: p.demo },
    { label: "Documentation", url: p.documentation },
    ...p.videos,
  ].filter((l) => l.url);
  return (
    <article className="study">
      <a
        href={
          visible("project_library") ? "#project_library" : visible("featured_projects") ? "#featured_projects" : "#hero"
        }
      >
        ← Projects
      </a>
      {p.category && <p className="eyebrow">{p.category}</p>}
      <h1>{p.title}</h1>
      {p.summary && <p className="intro">{p.summary}</p>}
      {p.slug === reportingSlug ? <ReportingExample /> : <Artwork p={p} />}
      {!!details.length && (
        <dl>
          {details.map(([k, v]) => (
            <div key={k}>
              <dt>{k}</dt>
              <dd>{v}</dd>
            </div>
          ))}
        </dl>
      )}
      {p.html && (
        <div
          className="markdown"
          dangerouslySetInnerHTML={{ __html: p.html }}
        />
      )}
      {[...p.screenshots, ...p.diagrams].map((m) => (
        <figure key={m.src}>
          <img src={m.src} alt={m.alt} loading="lazy" />
          <figcaption>{m.alt}</figcaption>
        </figure>
      ))}
      {(!!links.length || !!p.workflows.length) && (
        <div className="linkList">
          {links.map((l) => (
            <a href={l.url} key={l.label}>
              {l.label} ↗
            </a>
          ))}
          {p.workflows.map((l) => (
            <a href={l.url} download key={l.url}>
              {l.label} ↓
            </a>
          ))}
        </div>
      )}
      {visible("contact") && <a className="caseInquiry" href="#contact">Discuss a project like this &#8599;</a>}
    </article>
  );
}

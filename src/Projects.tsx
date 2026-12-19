import { WorkflowExamples } from "./WorkflowHero";
import { useState } from "react";
import { overviewProjects, publishedProjects, demos, projects, visible, reportingSlug, accessibleProject, config } from "./content";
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
type PreviewProps = {
  href: string; title: string; label?: string; summary?: string;
  cover?: Project["cover"]; previewVideo?: string; action: string; compact?: boolean;
};
function PreviewCard({href,title,label,summary,cover,previewVideo,action,compact}: PreviewProps) {
  const [hover, setHover] = useState(false);
  const [manual, setManual] = useState(false);
  const [playing, setPlaying] = useState(false);
  const show = manual || hover;
  function start() {
    if (!matchMedia("(prefers-reduced-motion: reduce)").matches) setHover(true);
  }
  function stop() { setHover(false); setPlaying(false); setManual(false); }
  return <div className={compact ? "libraryItem" : "workItem"}
    onPointerEnter={e=>{ if(e.pointerType === "mouse") start(); }}
    onPointerLeave={e=>{ if(e.pointerType === "mouse") stop(); }}
    onKeyDown={e=>{if(e.key==="Escape")stop();}}>
    <a href={href} className={compact ? "project" : "workLink"}
      onFocus={e=>{if(e.currentTarget.matches(":focus-visible")) start();}} onBlur={stop}
      onClick={()=>{
        if (href.startsWith("#demo/") && location.hash === href) {
          const lab = document.querySelector<HTMLDetailsElement>("#automation_lab");
          if (lab) { lab.open = true; lab.scrollIntoView(); lab.querySelector("summary")?.focus(); }
        }
      }}>
      {cover && <div className="previewMedia">
        <img loading="lazy" src={cover.src} alt={cover.alt}/>
        {previewVideo && show && <video src={previewVideo} muted autoPlay playsInline loop aria-hidden="true"
          onPlaying={()=>setPlaying(true)} onError={stop} style={{opacity:playing?1:0}}/>}
      </div>}
      <div>{label && <small>{label}</small>}<h3>{title}</h3>
        {summary && <p>{summary}</p>}<span className="projectAction">{action} ↗</span>
      </div>
    </a>
    {cover && previewVideo && <button className="clipToggle" aria-label={(show?"Stop":"Play")+" preview of "+title}
      onClick={()=>show ? stop() : setManual(true)}>{show?"Stop":"Play"}</button>}
  </div>;
}

export function AutomationExamples() {
  return <section className="section">
    <div className="sectionHead"><h2>Automation examples</h2></div>
    <div className="examplePair">
      <WorkflowExamples />
      <div className="workGrid">
        {demos.map(d =>
          d.kind === "simulation" && d.card && <PreviewCard key={d.name}
            {...d.card} href={"#demo/"+encodeURIComponent(d.name)} label="Simulation" action="Try example" />)}
      </div>
    </div>
  </section>;
}

export function ProjectShowcase({ overview = false }: { overview?: boolean }) {
  const [q, search] = useState(""),
    [category, setCategory] = useState(""),
    [status, setStatus] = useState(""),
    [sort, setSort] = useState("editorial");
  const matches = overview ? [
    ...overviewProjects.filter(p => p.slug !== reportingSlug),
    ...overviewProjects.filter(p => p.slug === reportingSlug),
   ] : projects.filter((p) => accessibleProject(p) && (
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
        .includes(q.trim().toLowerCase())
  ));
  const orderedMatches = [...matches];
  if (sort === "az" || sort === "za")
    orderedMatches.sort(
      (a, b) => a.title.localeCompare(b.title) * (sort === "az" ? 1 : -1),
    );
  function options(k: "category" | "status") {
    return [...new Set(projects.map((p) => p[k]).filter(Boolean))]
      .sort()
      .map((v) => <option key={v}>{v}</option>);
  }
  return (
    <div>
      {!overview && (config.enabled.project_library ? projects.length : publishedProjects.length) > 1 && (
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
              {[...new Set(publishedProjects.map(p => p.status).filter(Boolean))].sort().map(v => <option key={v}>{v}</option>)}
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
      {!overview && (
        <p role="status">
          {orderedMatches.length
            ? orderedMatches.length + (orderedMatches.length === 1 ? " project" : " projects")
            : "No matching projects."}
        </p>
      )}
      <div className={overview ? "workGrid" : "projectList"}>
      {orderedMatches.map(p => <PreviewCard key={p.slug} {...p} compact={!overview}
          href={"#/project/"+p.slug} label={p.publication !== "published" ? "Preview · Unverified draft" : [p.status, p.category].filter(Boolean).join(" · ")}
          action="View project" />)}
      </div>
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
      {p.publication !== "published" && <p className="accent">Preview · Unverified draft</p>}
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
      {visible("contact") && <a className="caseInquiry" href="#contact">I need something similar &#8599;</a>}
    </article>
  );
}

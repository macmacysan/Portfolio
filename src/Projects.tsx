import { useState } from "react";
import { overviewProjects, publishedProjects, projects, visible, reportingSlug, accessibleProject, config } from "./content";
import type { Project } from "./types";
import { ReportingExample } from "./components";
import { ProjectFigure } from "./Figures";
import { Heading, Key } from "./HeroScene";
function Artwork({ p }: { p: Project }) {
  return p.cover ? (
    <figure>
      <img src={p.cover.src} alt={p.cover.alt} loading="lazy" />
      {p.cover.label && <figcaption>{p.cover.label}</figcaption>}
    </figure>
  ) : p.figure ? (
    <ProjectFigure kind={p.figure} />
  ) : null;
}
type PreviewProps = {
  href: string; title: string; technologies: string[]; label?: string; summary?: string;
  cover?: Project["cover"]; previewVideo?: string; action: string; compact?: boolean; category?: string; position?: number;
};
function PreviewCard({href,title,technologies,label,summary,cover,previewVideo,action,compact,category="",position=0}: PreviewProps) {
  const [hover, setHover] = useState(false);
  const [manual, setManual] = useState(false);
  const [playing, setPlaying] = useState(false);
  const show = manual || hover;
  const Title = compact ? "h2" : "h3";
  function start() {
    if (!matchMedia("(prefers-reduced-motion: reduce)").matches) setHover(true);
  }
  function stop() { setHover(false); setPlaying(false); setManual(false); }
  return <div className={compact ? "libraryItem" : "workItem"}
    onPointerEnter={e=>{ if(e.pointerType === "mouse") start(); }}
    onPointerLeave={e=>{ if(e.pointerType === "mouse") stop(); }}
    onKeyDown={e=>{if(e.key==="Escape")stop();}}>
    <a href={href} className={compact ? "project" : "workLink"}
      onFocus={e=>{if(e.currentTarget.matches(":focus-visible")) start();}} onBlur={stop}>
      {cover && <div className="shot"><div className="previewMedia">
        <img loading="lazy" src={cover.src} alt={cover.alt}/>
        {cover.label && <span className="coverLabel">{cover.label}</span>}
        {previewVideo && show && <video src={previewVideo} muted autoPlay playsInline loop aria-hidden="true"
          onPlaying={()=>setPlaying(true)} onError={stop} style={{opacity:playing?1:0}}/>}
      </div>{!compact && <Key cap={(["lime","white","dark"] as const)[position%3]} icon={category}/>}</div>}
      <div>{label && <small>{label}</small>}<Title>{title}</Title>
        {summary && <p>{summary}</p>}{!!technologies.length && <small>{technologies.join(" · ")}</small>}<span className="projectAction">{action} ↗</span>
      </div>
    </a>
    {cover && previewVideo && <button className="clipToggle" aria-label={(show?"Stop":"Play")+" preview of "+title}
      onClick={()=>show ? stop() : setManual(true)}>{show?"Stop":"Play"}</button>}
  </div>;
}

export function ProjectShowcase({ overview = false }: { overview?: boolean }) {
  const [q, search] = useState(""),
    [category, setCategory] = useState(""),
    [technology, setTechnology] = useState(""),
    [status, setStatus] = useState(""),
    [sort, setSort] = useState("editorial");
  const matches = overview ? overviewProjects : projects.filter((p) => accessibleProject(p) && (
      (!technology || p.technologies.includes(technology)) &&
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
    return [...new Set(projects.filter(accessibleProject).map((p) => p[k]).filter(Boolean))]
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
            Technology
            <select value={technology} onChange={e=>setTechnology(e.target.value)}>
              <option value="">All technologies</option>
              {[...new Set(projects.filter(accessibleProject).flatMap(p=>p.technologies))].sort().map(t=><option key={t}>{t}</option>)}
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
      {!overview && (
        <p role="status">
          {orderedMatches.length
            ? orderedMatches.length + (orderedMatches.length === 1 ? " project" : " projects")
            : "No matching projects."}
        </p>
      )}
      <div className={overview ? "workGrid" : "projectList"}>
      {orderedMatches.map((p,i) => <PreviewCard key={p.slug} {...p} position={i} compact={!overview}
          href={(overview?"#/project/":"#project_library/")+p.slug} label={p.publication !== "published" ? "Preview · Unverified draft" : [p.status, p.category].filter(Boolean).join(" · ")}
          action="View case study" />)}
      </div>
    </div>
  );
}
export function ProjectCaseStudy({ project: p, library }: { project: Project; library: boolean }) {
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
      <a href={library?"#project_library":"#work"}>← Close case study</a>
      {p.category && <p className="eyebrow">{p.category}</p>}
      {p.publication !== "published" && <p className="accent">Preview · Unverified draft</p>}
      <Heading>{p.title}</Heading>
      {p.summary && <p className="intro">{p.summary}</p>}
      {p.slug === reportingSlug && p.stages ?
        <ReportingExample title="How a sale reaches the dashboard" stages={p.stages}/> : <>
          <Artwork p={p}/>
          {p.stages && <ol>{p.stages.map(([label,description])=>
            <li key={label}><strong>{label}</strong> {description}</li>)}</ol>}
        </>}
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
      {publishedProjects.length>1 && <nav className="related" aria-label="Related work">
        <h2>Related work</h2>
        {publishedProjects.filter(other=>other.slug!==p.slug)
          .sort((a,b)=>Number(b.category===p.category)-Number(a.category===p.category))
          .slice(0,2).map(other=><a key={other.slug} href={(library?"#project_library/":"#/project/")+other.slug}>{other.title} ↗</a>)}
      </nav>}
      {visible("contact") && <a className="caseInquiry" href="#contact">I need something similar &#8599;</a>}
    </article>
  );
}

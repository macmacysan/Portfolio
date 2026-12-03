import { useEffect, useState } from "react";
import { createRoot } from "react-dom/client";
import { site, config, projects, visible, type Section } from "./content";
import {
  Hero,
  ProjectShowcase,
  ProjectCaseStudy,
  AgentDemo,
  Skills,
  Timeline,
  Downloads,
  ContactForm,
} from "./components";
import "./style.css";
function Header() {
  return (
    <header>
      <a className="brand" href="#">
        <svg viewBox="0 0 30 30" aria-hidden="true">
          {[0, 1, 2, 3].map((i) => (
            <path
              key={i}
              d={`M${1 + i * 6} 23l5-16h3l-5 16z`}
              fill="currentColor"
            />
          ))}
        </svg>
        {site.brand}
      </a>
      <nav aria-label="Main navigation">
        {config.navigation
          .filter((n) => n.enabled && visible(n.target as Section))
          .map((n) => (
            <a key={n.target} href={"#" + n.target}>
              {n.label}
              {n.target === "contact" ? " ↗" : ""}
            </a>
          ))}
      </nav>
    </header>
  );
}
function Body({ id }: { id: Exclude<Section, "hero"> }) {
  switch (id) {
    case "featured_projects":
      return <ProjectShowcase featured />;
    case "project_library":
      return <ProjectShowcase />;
    case "about_me":
      return <p>{site.about}</p>;
    case "contact":
      return (
        <>
          <p>{site.contact}</p>
          <ContactForm />
        </>
      );
    case "automation_lab":
      return site.demos
        .filter((d) => d.steps.length)
        .map((d) => <AgentDemo key={d.name} demo={d} />);
    case "resources":
      return <Downloads items={site.lists.resources} />;
    case "experience":
    case "education":
    case "certifications":
    case "methodology":
      return <Timeline items={site.lists[id]} />;
    default:
      return <Skills items={site.lists[id]} />;
  }
}
const order = Object.keys(site.sections) as (keyof typeof site.sections)[];
function App() {
  const [hash, setHash] = useState(location.hash);
  useEffect(() => {
    const update = () => setHash(location.hash);
    window.addEventListener("hashchange", update);
    return () => window.removeEventListener("hashchange", update);
  }, []);
  const detail = hash.startsWith("#/project/");
  const project = projects.find(
    (p) =>
      p.slug === hash.slice(10) &&
      (visible("project_library") ||
        (p.featured && visible("featured_projects"))),
  );
  useEffect(() => {
    if (detail || !hash) window.scrollTo(0, 0);
    else document.getElementById(hash.slice(1))?.scrollIntoView();
    document.title =
      (detail ? (project?.title ?? "Project unavailable") + " | " : "") +
      site.brand;
  }, [hash, detail, project]);
  return (
    <div className="shell">
      <a
        className="skip"
        href="#main"
        onClick={(e) => {
          e.preventDefault();
          document.getElementById("main")?.focus();
        }}
      >
        Skip to content
      </a>
      <Header />
      <main id="main" tabIndex={-1}>
        {detail ? (
          project ? (
            <ProjectCaseStudy project={project} />
          ) : (
            <section>
              <h1>Project unavailable</h1>
              <a href="#">Return home</a>
            </section>
          )
        ) : (
          <>
            {visible("hero") && <Hero />}
            {order.filter(visible).map((id) => (
              <section className="section" id={id} key={id}>
                <div className="sectionHead">
                  <div>
                    {id === "featured_projects" && (
                      <small className="sampleLabel">{site.contentLabel}</small>
                    )}
                    <h2>{site.sections[id]}</h2>
                  </div>
                  {id === "featured_projects" && visible("project_library") && (
                    <a href="#project_library">Project library ↗</a>
                  )}
                </div>
                <Body id={id} />
              </section>
            ))}
          </>
        )}
      </main>
      <footer>
        {site.brand}
        <small>{site.contentLabel}</small>
      </footer>
    </div>
  );
}
createRoot(document.getElementById("root")!).render(<App />);

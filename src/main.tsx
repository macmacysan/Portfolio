import { useEffect, useState } from "react";
import { createRoot } from "react-dom/client";
import {
  site,
  config,
  projects,
  demos,
  accessibleProject,
  visible,
  type Section,
} from "./content";
import { Hero, Skills, Timeline, Downloads, ContactForm } from "./components";
import { ProjectShowcase, ProjectCaseStudy } from "./Projects";
import { AgentDemo } from "./Lab";
import { ProfessionalProfile, TechnicalSkills } from "./Profile";
import "./style.css";
function Header() {
  const [menu, setMenu] = useState(false);
  const [theme, setTheme] = useState(document.documentElement.dataset.theme || "system");
  function changeTheme(value: string) {
    setTheme(value);
    document.documentElement.dataset.theme = value;
    try { localStorage.setItem("portfolio-theme", value); } catch {}
  }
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
      <select aria-label="Theme" value={theme} onChange={e => changeTheme(e.target.value)}>
        <option value="system">System</option><option value="light">Light</option><option value="dark">Dark</option>
      </select>
      <button className="menuToggle" aria-expanded={menu} aria-controls="navigation" onClick={() => setMenu(!menu)}>Menu</button>
      <nav id="navigation" data-open={menu} aria-label="Main navigation" onClick={() => setMenu(false)}>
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
      return <ProfessionalProfile />;
    case "technical_stack":
      return <TechnicalSkills />;
    case "contact":
      return (
        <>
          <p>{site.contact}</p>
          <ContactForm />
        </>
      );
    case "automation_lab":
      return demos.map((d) => <AgentDemo key={d.name} demo={d} />);
    case "resources":
      return <Downloads items={site.lists.resources} />;
    case "experience":
    case "education":
    case "certifications":
    case "methodology":
      return <Timeline items={site.lists[id].map((r) => r.text)} />;
    default:
      return <Skills items={site.lists[id].map((r) => r.text)} />;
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
    (p) => p.slug === hash.slice(10) && accessibleProject(p),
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
                    {site.contentLabel && id === "featured_projects" && (
                      <small className="sampleLabel">{site.contentLabel}</small>
                    )}
                    <h2>{site.sections[id]}</h2>
                  </div>
                  {id === "featured_projects" && visible("project_library") && (
                    <a href="#project_library">Project library ↗</a>
                  )}
                </div>
                {id === "project_library" && visible("featured_projects") ? (
                  <details className="libraryDisclosure"><summary>Browse all projects</summary><Body id={id} /></details>
                ) : <Body id={id} />}
              </section>
            ))}
          </>
        )}
      </main>
      <footer>
        {site.brand}
        {site.contentLabel && <small>{site.contentLabel}</small>}
      </footer>
    </div>
  );
}
createRoot(document.getElementById("root")!).render(<App />);

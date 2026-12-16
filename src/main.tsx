import "@fontsource-variable/space-grotesk";
import { useEffect, useState } from "react";
import { createRoot } from "react-dom/client";
import {
  site,
  profile,
  config,
  projects,
  demos,
  accessibleProject,
  visible,
  type Section,
} from "./content";
import { Hero, Skills, Timeline, Downloads } from "./components";
import { AutomationExamples, ProjectShowcase, ProjectCaseStudy } from "./Projects";
import { AgentDemo } from "./Lab";
import { ProfessionalProfile, TechnicalSkills, ToolStrip } from "./Profile";
import { PortfolioChat } from "./PortfolioChat";
import "./style.css";
import "./flow.css";
import { Scheduler } from "./Scheduler";
function Header({ hash }: { hash: string }) {
  const [menu, setMenu] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [compact, setCompact] = useState(false);
  const [active, setActive] = useState("");
  useEffect(() => {
    let previous = window.scrollY;
    const sections = config.navigation
      .filter(item => item.enabled)
      .map(item => document.getElementById(item.target))
      .filter((el): el is HTMLElement => !!el);
    function update() {
      const y = Math.max(0, window.scrollY);
      setCompact(y > 24);
      if (y <= 80 || y < previous) {
        setHidden(false);
        previous = y;
      } else if (y - previous > 8) {
        setHidden(true);
        previous = y;
      }
      const bottom = y + window.innerHeight >= document.documentElement.scrollHeight - 2;
      let current = hash.startsWith("#/project/") || hash === "#project_library" ? "featured_projects" : "";
      let nearest = -Infinity;
      for (const section of sections) {
        const top = section.getBoundingClientRect().top;
        if ((bottom || top <= Math.max(108, window.innerHeight * .25)) && top > nearest) {
          current = section.id;
          nearest = top;
        }
      }
      setActive(current);
    }
    function reveal(event: PointerEvent) {
      if (event.pointerType === "mouse" && event.clientY <= 24) setHidden(false);
    }
    update();
    setHidden(false);
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    window.addEventListener("pointermove", reveal);
    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
      window.removeEventListener("pointermove", reveal);
    };
  }, [hash]);
  const [theme, setTheme] = useState(document.documentElement.dataset.theme || "system");
  function changeTheme(value: string) {
    setTheme(value);
    document.documentElement.dataset.theme = value;
    try { localStorage.setItem("portfolio-theme", value); } catch {}
  }
  return (
    <header data-compact={compact} data-hidden={hidden && !menu}
      onKeyDown={e => {
        if (e.key === "Escape" && menu) {
          setMenu(false);
          e.currentTarget.querySelector<HTMLButtonElement>(".menuToggle")?.focus();
        }
      }}>
      <a className="brand" href="#" onClick={() => setMenu(false)}>
        <svg viewBox="0 0 30 30" aria-hidden="true">
          <path d="M2 24V6l8 12 8-12v18M18 6l6 17 5-17" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinejoin="round"/>
        </svg>
        {site.brand}
      </a>
      <label className="themeControl" title={"Theme · " + theme}>
        <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.65">
          <circle cx="12" cy="12" r="8" />
          <path d="M12 4a8 8 0 0 1 0 16Z" fill="currentColor" />
        </svg>
        <select aria-label="Theme" value={theme} onChange={e => changeTheme(e.target.value)}>
        <option value="system">System</option><option value="light">Light</option><option value="dark">Dark</option>
        </select>
      </label>
      <button className="menuToggle" aria-expanded={menu} aria-controls="navigation" onClick={() => setMenu(!menu)}>Menu</button>
      <nav id="navigation" data-open={menu} aria-label="Main navigation" onClick={() => setMenu(false)}>
        {config.navigation
          .filter((n) => n.enabled && visible(n.target as Section))
          .map((n) => (
            <a key={n.target} href={"#" + n.target} aria-current={active === n.target ? "location" : undefined}>
              {n.label}
              {n.target === "contact" ? " ↗" : ""}
            </a>
          ))}
      </nav>
    </header>
  );
}
function DemoPicker({ hash }: { hash: string }) {
  const current = demos.find(d => hash === "#demo/" + encodeURIComponent(d.name)) ?? demos[0];
  return <>
    <div className="workflow">{demos.map(demo =>
      <button key={demo.name} aria-pressed={current === demo} onClick={() => { location.hash = "demo/" + encodeURIComponent(demo.name); }}>{demo.name}</button>)}</div>
    <AgentDemo key={current.name} demo={current} />
    {visible("contact") && <a className="caseInquiry" href="#contact">Discuss a similar task ↗</a>}
  </>;
}

function TimeCalculator({share}: {share: (summary:string) => void}) {
  const [currency, setCurrency] = useState("USD");
  const [rate, setRate] = useState("10");
  const [portion, setPortion] = useState(50);
  const [values, setValues] = useState(["30", "4", "22"]);
  const [minutes, times, days] = values.map(Number);
  const valid = values.every(v => Number.isInteger(+v) && +v > 0) &&
    days <= 31 && minutes * times <= 1440 && +rate >= 0 && Number.isFinite(+rate * 8928);
  const money = (n:number) => n.toLocaleString("en", {style:"currency", currency, currencyDisplay:"code"});
  const hours = minutes * times * days / 60;
  const format = (n: number) => n.toLocaleString("en", {maximumFractionDigits: 2});
  const saved = hours * portion / 100;
  const summary = [
    `Current workload: ${minutes} min × ${times} per day × ${days} days = ${format(hours)} hours/month.`,
    rate && `Labor cost at ${money(+rate)}/hour: ${money(hours * +rate)}/month or ${money(hours * +rate * 12)}/year.`,
    `If ${portion}% can be automated: ${format(saved)} hours/month potentially freed.`,
    rate && `Value of that time before expenses: ${money(saved * +rate)}/month or ${money(saved * +rate * 12)}/year.`,
  ].filter(Boolean).join("\n");
  return <div className="calculator">
    <div>
      {site.lists.time.map(({text}) => <p key={text}>{text}</p>)}
      {["Minutes per task", "Times per day", "Workdays per month"].map((label,i) =>
        <label key={label}>{label}
          <input type="number" min={1} max={i === 2 ? 31 : 1440} value={values[i]}
            onChange={e => setValues(values.map((v,j) => i === j ? e.target.value : v))}/>
        </label>)}
      <label>Currency
        <select value={currency} onChange={e=>setCurrency(e.target.value)}>
          {["USD","PHP","AUD","GBP"].map(c=><option key={c}>{c}</option>)}
        </select>
      </label>
      <label>Hourly cost (optional)<input type="number" min="0" step="any" value={rate} onChange={e=>setRate(e.target.value)}/></label>
      <label>Share you could automate · {portion}%<input type="range" value={portion} onChange={e=>setPortion(+e.target.value)}/></label>
    </div>
    <div>
      <output aria-live="polite">{valid ? <>
        <strong>{format(hours)} {hours === 1 ? "hour" : "hours"}</strong> per month
        <p>{format(hours * 12)} hours a year</p>
        {rate && <p>Current cost · {money(hours * +rate)} monthly / {money(hours * +rate * 12)} yearly</p>}
        <h3>{format(saved)} hours back per month at {portion}%</h3>
        {rate && <p>Value of that time · {money(saved * +rate)} monthly / {money(saved * +rate * 12)} yearly</p>}
        <p>These estimates exclude setup, subscriptions and ongoing checks. Time freed may not reduce payroll.</p>
      </> : "Use positive whole numbers up to 31 days a month and 24 hours a day. Hourly cost must be zero or more."}</output>
      {valid && visible("contact") && <a className="caseInquiry" href="#contact" onClick={()=>share(summary)}>Discuss this estimate ↗</a>}
    </div>
  </div>;
}

function Body({ id, estimate, share }: { estimate:string; share:(value:string)=>void; id: Exclude<Section, "hero" | "automation_lab"> }) {
  switch (id) {
    case "methodology":
    case "services":
    case "core_capabilities":
      return <div className="benefits">{site.lists[id].map(({heading,text},i) =>
        <div key={i}>{heading && <h3>{heading}</h3>}<p>{text}</p></div>)}</div>;
    case "faq":
      return site.lists.faq.map(({heading,text},i) => heading
        ? <details key={i}><summary>{heading}</summary><p>{text}</p></details>
        : <p key={i}>{text}</p>);
    case "time":
      return <TimeCalculator share={share} />;
    case "featured_projects":
      return <ProjectShowcase overview />;
    case "project_library":
      return null; // Rendered by Library.
    case "about_me":
      return <ProfessionalProfile />;
    case "technical_stack":
      return <ToolStrip />;
    case "contact":
      return (
        <>
          <div className="contactCopy">
            <p>{site.contact}</p>
            {profile?.email && <p><a href={"mailto:" + profile.email}>{profile.email} ↗</a></p>}
          </div>
          <Scheduler estimate={estimate} />
        </>
      );
    case "resources":
      return <Downloads items={site.lists.resources} />;
    case "experience":
    case "education":
    case "certifications":
      return <Timeline items={site.lists[id].map((r) => r.text)} />;
    default:
      return <Skills items={site.lists[id].map((r) => r.text)} />;
  }
}
const order = (Object.keys(site.sections) as (keyof typeof site.sections)[])
  .filter(id => id !== "project_library" && id !== "automation_lab");
function Library({ hash }: { hash: string }) {
  const tools = hash === "#/tools";
  const examples = !tools && hash !== "#project_library";
  return <section className="libraryPage">
    <a href={visible("featured_projects") ? "#featured_projects" : "#"}>← Back to portfolio</a>
    <h1>Project library</h1>
    <nav aria-label="Browse portfolio">
      {visible("project_library") && <a href="#project_library" aria-current={hash === "#project_library" ? "page" : undefined}>Projects</a>}
      {visible("automation_lab") && <a href="#/demos" aria-current={examples ? "page" : undefined}>Interactive demos</a>}
      {visible("technical_stack") && <a href="#/tools" aria-current={tools ? "page" : undefined}>Tools &amp; skills</a>}
    </nav>
    {tools ? <TechnicalSkills /> : examples ? <>
      <AutomationExamples />
      <details className="extra" id="automation_lab">
        <summary>{site.sections.automation_lab}</summary>
        <DemoPicker hash={hash} />
      </details>
    </> : <ProjectShowcase />}
  </section>;
}
function useScrollReveals(route: string) {
  useEffect(() => {
    if (!("IntersectionObserver" in window) ||
        matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const observer = new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        observer.unobserve(entry.target);
        if (!entry.target.matches(":focus-within")) entry.target.classList.add("enterFrame");
      }
    });
    // Leave the initial viewport and deep-link destination immediately readable.
    const targets = document.querySelectorAll(
      ".sectionHead, .benefits > div, .workItem, .profile, .toolRow, " +
      ".examplePair > figure, #faq details, .contactCopy, .scheduler, .libraryItem, " +
      ".skillGroups details, .study > dl, .study > figure, .markdown > *, .study > .linkList",
    );
    for (const target of targets) {
      if (target.getBoundingClientRect().top >= window.innerHeight) observer.observe(target);
    }
    return () => {
      observer.disconnect();
      targets.forEach(target => target.classList.remove("enterFrame"));
    };
  }, [route]);
}

function App() {
  const [estimate, share] = useState("");
  const [hash, setHash] = useState(location.hash);
  useEffect(() => {
    const update = () => setHash(location.hash);
    window.addEventListener("hashchange", update);
    return () => window.removeEventListener("hashchange", update);
  }, []);
  const tools = hash === "#/tools" && visible("technical_stack");
  const examples = visible("automation_lab") && (hash === "#/demos" || hash === "#automation_lab" ||
    demos.some(d => hash === "#demo/" + encodeURIComponent(d.name)));
  const library = tools || examples || (hash === "#project_library" && visible("project_library"));
  const detail = hash.startsWith("#/project/");
  const project = projects.find(
    (p) => p.slug === hash.slice(10) && accessibleProject(p),
  );
  useEffect(() => {
    if (detail || (library && !examples) || hash === "#/demos" || !hash) {
      if (hash) document.getElementById("main")?.focus({preventScroll:true});
      window.scrollTo(0, 0);
    }
    else {
      const target = document.getElementById(hash.startsWith("#demo/") ? "automation_lab" : hash === "#discovery" ? "contact" : hash.slice(1));
      if (target instanceof HTMLDetailsElement) target.open = true;
      target?.scrollIntoView();
      if (hash.startsWith("#demo/")) target?.querySelector("summary")?.focus();
    }
    document.title =
      (examples ? "Interactive demos | " : library ? (tools ? "Tools and skills | " : "Projects | ") : detail ? (project?.title ?? "Project unavailable") + " | " : "") +
      site.brand;
  }, [hash, detail, project, library, tools, examples]);
  useScrollReveals(hash);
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
      <Header hash={hash} />
      <main id="main" tabIndex={-1}>
        {library ? <Library hash={hash} /> : detail ? (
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
              ["experience","education","core_capabilities"].includes(id) ?
              <details className="extra" id={id} key={id}>
                <summary>{site.sections[id]}</summary><Body id={id} estimate={estimate} share={share} />
              </details> :
              <section className="section" id={id} key={id}>
                <div className="sectionHead">
                  <div>
                    {site.contentLabel && id === "featured_projects" && (
                      <small className="sampleLabel">{site.contentLabel}</small>
                    )}
                    <h2>{site.sections[id]}</h2>
                  </div>
                  {id === "featured_projects" && visible("project_library") && <a href="#project_library">Project library ↗</a>}
                  {id === "technical_stack" && <a href="#/tools">All tools ↗</a>}
                </div>
                <Body id={id} estimate={estimate} share={share} />
              </section>
            ))}
          </>
        )}
      </main>
      {visible("contact") && site.lists.assistant.length > 0 && <PortfolioChat hasHero={!library && !detail && visible("hero")} />}
      <footer>
        {site.brand}
        {visible("project_library") && <a href="#project_library">Project library ↗</a>}
        {site.contentLabel && <small>{site.contentLabel}</small>}
      </footer>
    </div>
  );
}
createRoot(document.getElementById("root")!).render(<App />);

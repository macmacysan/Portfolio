import { useState } from "react";
import { profile, site, visible, config, type Section, projects, accessibleProject, demos } from "./content";
import { AutomationExamples, ProjectShowcase, ProjectCaseStudy } from "./Projects";
import { ProfessionalProfile, TechnicalSkills } from "./Profile";
import { Scheduler } from "./Scheduler";
import { AgentDemo } from "./Lab";

const panels = [
  { id: "overview", label: "Overview", code: "00" },
  { id: "systems", label: "Systems", code: "01" },
  { id: "work", label: "Selected work", code: "02" },
  { id: "profile", label: "Profile", code: "03" },
  { id: "contact", label: "Start a project", code: "04" },
] as const;
type Panel = typeof panels[number]["id"];

function IdentityMark() {
  return <span className="identityMark" aria-label="Mark Joseph Verdadero">MV<span>•</span></span>;
}

export function PersonalOS({ hash, estimate }: { hash: string; estimate: string }) {
  const route: Panel = hash.startsWith("#/project/") || hash === "#/tools" || hash === "#/demos" || hash.startsWith("#demo/") || hash === "#project_library" || hash === "#featured_projects" ? hash === "#/tools" ? "profile" : hash === "#/demos" || hash.startsWith("#demo/") ? "systems" : "work" : hash === "#contact" || hash === "#discovery" ? "contact" : hash === "#about_me" ? "profile" : "overview";
  const demo = demos.find(d => hash === "#demo/" + encodeURIComponent(d.name)) ?? demos[0];
  const [manualPanel, setManualPanel] = useState<Panel | null>(null);
  const panel = manualPanel ?? route;
  const [task, setTask] = useState("New customer inquiry");
  const [routed, setRouted] = useState(false);
  const navigation = config.navigation.filter(item => item.enabled && visible(item.target as Section));
  const selected = panels.find(item => item.id === panel)!;

  return <div className="osRoot">
    <header className="osBar">
      <a className="osIdentity" href="#" onClick={() => setManualPanel("overview")}><IdentityMark/><span>{site.brand}<small>AI AUTOMATION · SOFTWARE</small></span></a>
      <div className="osPresence"><i/> Available for select projects</div>
      <a className="osContact" href="#contact" onClick={() => setManualPanel("contact")}>Let’s talk <span>↗</span></a>
    </header>

    <div className="osFrame">
      <aside className="osRail" aria-label="Portfolio sections">
        <p>PERSONAL SYSTEM / 01</p>
        <nav>
          {panels.map(item => <button key={item.id} className={panel === item.id ? "isActive" : ""} aria-current={panel === item.id ? "page" : undefined} onClick={() => { setManualPanel(item.id); if(item.id === "contact") location.hash="contact"; if(item.id === "work") location.hash="featured_projects"; if(item.id === "profile") location.hash="about_me"; if(item.id === "overview") history.replaceState(null,"",location.pathname+location.search); }}>
            <span>{item.code}</span>{item.label}
          </button>)}
        </nav>
        <div className="osRailFoot"><span>PH · UTC+8</span><span>BUILD 2026</span></div>
      </aside>

      <main id="main" className="osMain" tabIndex={-1}>
        <div className="osBreadcrumb"><span>MV / PORTFOLIO</span><span>{selected.code} — {selected.label.toUpperCase()}</span></div>
        {panel === "overview" && <>
          <section className="osWelcome">
            <div className="osIntro">
              <p className="osLabel">INDEPENDENT BUILDER · PHILIPPINES</p>
              <h1>Mark Joseph<br/>Verdadero</h1>
              <p className="osRole">AI Automation Specialist <span>+</span> Developer</p>
              <p className="osSummary">I connect AI, software and the everyday work between them—turning repetitive processes into systems people can trust.</p>
              <div className="osFacts"><span>7 YEARS SOFTWARE</span><span>5 YEARS AUTOMATION</span></div>
            </div>
            <div className="osInspector">
              <div className="inspectorHead"><span>INTERACTIVE / 001</span><span>LOCAL SIMULATION</span></div>
              <label htmlFor="task-input">Give the system a task</label>
              <div className="taskEntry"><input id="task-input" value={task} onChange={e => { setTask(e.target.value); setRouted(false); }} aria-label="Example business request"/><button onClick={() => setRouted(true)} disabled={!task.trim()}>Run <span>↗</span></button></div>
              <div className="taskFlow" aria-live="polite">
                <div><small>INPUT</small><strong>{task || "Waiting for a request"}</strong></div>
                <i aria-hidden="true">↓</i>
                <div><small>AGENT DECISION</small><strong>{routed ? "Classify intent · Check required details" : "Understand → validate → choose a route"}</strong></div>
                <i aria-hidden="true">↓</i>
                <div className={routed ? "flowResult" : ""}><small>SAFE NEXT STEP</small><strong>{routed ? "Prepare a reply for a person to review" : "Human approval when the action matters"}</strong></div>
              </div>
              <p className="simNote">Illustrative browser demo · No data is sent or stored.</p>
            </div>
          </section>
          <div className="osCapabilityLine"><span>WHAT I BUILD</span><p>AI agents <b>·</b> workflow automation <b>·</b> system integrations <b>·</b> web and mobile software</p></div>
          {visible("automation_lab") && <section className="osSection" id="systems"><div className="osSectionTitle"><small>LIVE WORKBENCH / 01</small><h2>Systems in motion</h2><p>Explore sample requests, decisions and handoffs.</p></div><AutomationExamples/><a className="osInlineLink" href="#/demos" onClick={() => setManualPanel("systems")}>Open the simulation bench ↗</a></section>}
          {visible("featured_projects") && <section className="osSection osWork" id="work"><div className="osSectionTitle"><small>SELECTED EVIDENCE / 02</small><h2>Built for real operations</h2><p>Published work and the systems behind it.</p></div><ProjectShowcase overview/></section>}
          {visible("about_me") && <section className="osSection" id="profile"><div className="osSectionTitle"><small>OPERATOR / 03</small><h2>How I work</h2></div><ProfessionalProfile/></section>}
          {visible("technical_stack") && <section className="osSection"><div className="osSectionTitle"><small>TOOLS IN CONTEXT</small><h2>Working stack</h2></div><TechnicalSkills/></section>}
        </>}
        {panel === "systems" && <section className="osPanel"><div className="osSectionTitle"><small>LIVE WORKBENCH / 01</small><h1>Systems in motion</h1><p>Browser-based examples use sample data only.</p></div><AutomationExamples/>{hash.startsWith("#demo/") && <div className="osAgentDemo"><div className="osSectionTitle"><small>STEP THROUGH / SIMULATION</small><h2>{demo.name}</h2></div><AgentDemo key={demo.name} demo={demo}/></div>}</section>}
        {panel === "work" && <section className="osPanel"><small>SELECTED EVIDENCE / 02</small>{hash.startsWith("#/project/") ? (() => { const p=projects.find(p => p.slug === hash.slice(10) && accessibleProject(p)); return p ? <ProjectCaseStudy project={p}/> : <><h1>Project unavailable</h1><a href="#project_library">Return to projects</a></>; })() : <><div className="osSectionTitle"><h1>Project index</h1></div><ProjectShowcase/></>}</section>}
        {panel === "profile" && <section className="osPanel"><div className="osSectionTitle"><small>OPERATOR / 03</small><h1>Profile &amp; tools</h1></div><ProfessionalProfile/><TechnicalSkills/></section>}
        {panel === "contact" && <section className="osPanel osContactPanel"><div className="osSectionTitle"><small>NEW ENGAGEMENT / 04</small><h1>What should<br/>work better?</h1><p>{site.contact}</p>{profile?.email && <a href={`mailto:${profile.email}`}>{profile.email} ↗</a>}</div><Scheduler estimate={estimate}/></section>}
      </main>
      <aside className="osContext"><div className="contextTop"><span>CONTEXT</span><span>01—04</span></div><p>BUILDING SYSTEMS THAT RETURN TIME TO PEOPLE.</p><dl><div><dt>FOCUS</dt><dd>Applied AI<br/>Workflow design<br/>Custom software</dd></div><div><dt>APPROACH</dt><dd>Make the process clear.<br/>Keep people in control.</dd></div></dl><div className="contextBottom"><span>MARK / MJV</span><span>© 2026</span></div></aside>
    </div>
  </div>;
}

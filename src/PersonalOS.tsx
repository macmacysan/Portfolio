import { useEffect, useState } from "react";
import { profile, site, visible, type Section, projects, accessibleProject, demos, config } from "./content";
import { AutomationExamples, ProjectShowcase, ProjectCaseStudy } from "./Projects";
import { ProfessionalProfile, TechnicalSkills } from "./Profile";
import { Scheduler } from "./Scheduler";
import { AgentDemo } from "./Lab";

const panels = [
  { id: "overview", label: "Overview", code: "00", section: "hero" },
  { id: "systems", label: "Systems", code: "01", section: "automation_lab" },
  { id: "work", label: "Selected work", code: "02", section: "featured_projects" },
  { id: "profile", label: "Profile", code: "03", section: "about_me" },
  { id: "contact", label: "Start a project", code: "04", section: "contact" },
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
  const [theme, setTheme] = useState(document.documentElement.dataset.theme || "system");
  useEffect(() => { try { const saved=localStorage.getItem("portfolio-theme"); if(saved){setTheme(saved);document.documentElement.dataset.theme=saved;} } catch {} }, []);
  const navigation = panels.filter(item => item.id === "overview" || ("section" in item && visible(item.section as Section)));
  const selected = panels.find(item => item.id === panel)!;

  return <div className="osRoot">
    <header className="osBar">
      <a className="osIdentity" href="#" onClick={() => setManualPanel("overview")}><IdentityMark/><span>{site.brand}<small>AI AUTOMATION · SOFTWARE</small></span></a>
      <div className="osPresence"><i/> Available for select projects</div>
      <div className="osBarActions"><label className="osTheme" title="Color theme"><span aria-hidden="true">◐</span><select aria-label="Color theme" value={theme} onChange={e => {const v=e.target.value;setTheme(v);document.documentElement.dataset.theme=v;try{localStorage.setItem("portfolio-theme",v)}catch{}}}><option value="system">System</option><option value="light">Light</option><option value="dark">Dark</option></select></label><a className="osContact" href="#contact" onClick={() => setManualPanel("contact")}>Let’s talk <span>↗</span></a></div>
    </header>

    <div className="osFrame">
      <aside className="osRail" aria-label="Portfolio sections">
        <p>PERSONAL SYSTEM / 01</p>
        <nav>
          {navigation.map(item => <button key={item.id} className={panel === item.id ? "isActive" : ""} aria-current={panel === item.id ? "page" : undefined} onClick={() => { setManualPanel(item.id); if(item.id === "contact") location.hash="contact"; if(item.id === "work") location.hash="featured_projects"; if(item.id === "profile") location.hash="about_me"; if(item.id === "systems") location.hash="/demos"; if(item.id === "overview") history.replaceState(null,"",location.pathname+location.search); }}>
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
          {visible("featured_projects") && <section className="osSection osWork" id="work"><div className="osSectionTitle"><small>SELECTED EVIDENCE / 02</small><h2>Built for real operations</h2><p>Published work and the systems behind it.</p></div><ProjectShowcase overview/>{visible("project_library") && <a className="osInlineLink" href="#project_library" onClick={() => setManualPanel("work")}>Open complete project library ↗</a>}</section>}
          {(visible("about_me") || visible("methodology")) && <section className="osSection" id="profile"><div className="osSectionTitle"><small>OPERATOR / 03</small><h2>How I work</h2></div>{visible("about_me") && <ProfessionalProfile/>}{visible("methodology") && <div className="osMethod"><h3>{site.sections.methodology}</h3>{site.lists.methodology.map((step,i)=><div key={step.heading}><span>0{i+1}</span><strong>{step.heading}</strong><p>{step.text}</p></div>)}</div>}</section>}
          {visible("technical_stack") && <section className="osSection"><div className="osSectionTitle"><small>TOOLS IN CONTEXT</small><h2>Working stack</h2></div><TechnicalSkills/></section>}
        </>}
        {panel === "systems" && <section className="osPanel"><div className="osSectionTitle"><small>LIVE WORKBENCH / 01</small><h1>Systems in motion</h1><p>Browser-based examples use sample data only.</p></div><AutomationExamples/>{hash.startsWith("#demo/") && <div className="osAgentDemo"><div className="osSectionTitle"><small>STEP THROUGH / SIMULATION</small><h2>{demo.name}</h2></div><AgentDemo key={demo.name} demo={demo}/></div>}{config.enabled.automation_lab && <div className="osDemoPicker">{demos.filter(d=>d.kind==="simulation").map(d=><a key={d.name} href={'#demo/'+encodeURIComponent(d.name)}>{d.name}<span>Open simulation ↗</span></a>)}</div>}</section>}
        {panel === "work" && <section className="osPanel"><small>SELECTED EVIDENCE / 02</small>{hash.startsWith("#/project/") ? (() => { const p=projects.find(p => p.slug === hash.slice(10) && accessibleProject(p)); return p ? <ProjectCaseStudy project={p}/> : <><h1>Project unavailable</h1><a href="#project_library">Return to projects</a></>; })() : <><div className="osSectionTitle"><h1>Project index</h1></div><ProjectShowcase/>{visible("project_library") && <div className="osDraftNote">Unverified project drafts are visible in this library and labeled before opening. They are not included in the homepage’s published work.</div>}</>}</section>}
        {panel === "profile" && <section className="osPanel"><div className="osSectionTitle"><small>OPERATOR / 03</small><h1>Profile &amp; tools</h1></div>{visible("about_me") && <ProfessionalProfile/>}{visible("experience") && <div className="osMethod"><h2>{site.sections.experience}</h2>{site.lists.experience.map((item,i)=><div key={i}><span>0{i+1}</span><p>{item.text}</p></div>)}</div>}{visible("education") && <div className="osMethod"><h2>{site.sections.education}</h2>{site.lists.education.map((item,i)=><p key={i}>{item.text}</p>)}</div>}{visible("technical_stack") && <TechnicalSkills/>}{visible("resources") && site.lists.resources.length>0 && <div className="osMethod"><h2>{site.sections.resources}</h2>{site.lists.resources.map(item=><a key={item.file} href={item.file} download>{item.label} ↓</a>)}</div>}{visible("certifications") && site.lists.certifications.map((item,i)=><p key={i}>{item.text}</p>)}</section>}
        {panel === "contact" && <section className="osPanel osContactPanel"><div className="osSectionTitle"><small>NEW ENGAGEMENT / 04</small><h1>What should<br/>work better?</h1><p>{site.contact}</p>{profile?.email && <a href={`mailto:${profile.email}`}>{profile.email} ↗</a>}</div><Scheduler estimate={estimate}/></section>}
      </main>
      <aside className="osContext"><div className="contextTop"><span>CONTEXT</span><span>01—04</span></div><p>BUILDING SYSTEMS THAT RETURN TIME TO PEOPLE.</p><dl><div><dt>FOCUS</dt><dd>Applied AI<br/>Workflow design<br/>Custom software</dd></div><div><dt>APPROACH</dt><dd>Make the process clear.<br/>Keep people in control.</dd></div></dl><div className="contextBottom"><span>MARK / MJV</span><span>© 2026</span></div></aside>
    </div>
  </div>;
}

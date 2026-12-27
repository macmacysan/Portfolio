import { useEffect, useState } from "react";
import { profile, site, visible, projects, accessibleProject, demos, preview } from "./content";
import { ProjectShowcase, ProjectCaseStudy } from "./Projects";
import { ProfessionalProfile, ToolStrip } from "./Profile";
import { Scheduler, live } from "./Scheduler";
import { AgentDemo } from "./Lab";

import { moveWorkflow } from "./WorkflowIllustration";
import { KeyFlow } from "./KeyFlow";
import { HeroReel } from "./HeroReel";

const work = visible("featured_projects") || visible("project_library");
const about = visible("about_me") || visible("principles") || visible("experience") || visible("education") || visible("resources") || visible("certifications");
const workLink = visible("featured_projects") ? "#work" : "#project_library";
const panels = [
  ["Work",workLink,work],
  ["Automation Lab","#lab",visible("automation_lab")],
  ["About","#about_me",about],["Process","#methodology",visible("methodology")]
] as const;
const simulations = demos.filter(d=>d.kind==="simulation");
const inquiry = simulations.find(d=>d.scenarios && d.publication==="published");
function Topics({section}:{section:"services"|"methodology"|"risk"|"faq"|"principles"|"experience"|"education"|"certifications"}){
  if(!visible(section)) return null;
  const expandable = section==="faq";
  return <section className="chapter" id={section} tabIndex={-1}>
    <h2>{site.sections[section]}</h2>
    <div className={expandable?"topics":"steps"}>
      {site.lists[section].map(({heading,text},i)=>expandable ?
        <details key={i}><summary>{heading}</summary><p>{text}</p>
        </details> :
        <div key={i}><span className="caption">0{i+1}</span><div><h3>{heading}</h3><p>{text}</p></div></div>)}
    </div>
  </section>
}
function Invitation(){
  return <div className="invitation">
    <h2>{site.sections.contact}</h2><p>{site.contact}</p>
    {profile?.email && <a className="inline" href={"mailto:"+profile.email}>{profile.email} ↗</a>}
  </div>
}
function CaseDetails({slug,library=false}:{slug:string;library?:boolean}){
  const project = projects.find(p=>p.slug===slug && accessibleProject(p));
  const back = library ? "#project_library" : workLink;
  return <section id="case" tabIndex={-1}>
    {project ? <ProjectCaseStudy project={project} library={library}/> :
      <><h2>Project unavailable</h2><a href={back}>Return to work</a></>}
  </section>
}

function Monogram() {
  return <svg width="50" height="32" viewBox="0 0 50 32" fill="none" aria-hidden="true">
          <path d="M3 28V4L15 21 27 4V28M27 4L37 28 47 4" stroke="currentColor" strokeWidth="4" strokeLinejoin="round"/>
        </svg>
}

function Overview({hash,estimate}:{hash:string;estimate:string}){
  const showReel = profile?.image === "/images/mark-joseph-verdadero.jpg";
  const demo = simulations.find(d=>hash==="#demo/"+encodeURIComponent(d.name)) ?? inquiry ?? simulations[0];
  const caseOpen = hash.startsWith("#/project/");
  return <>
    {visible("hero") && <section className="lead" onPointerMove={showReel ? undefined : moveWorkflow} onPointerLeave={showReel ? undefined : moveWorkflow}>
      {showReel ? <HeroReel/> : <div className="leadPortrait">
        <Monogram/>
        {profile?.image && <img src={profile.image} fetchPriority="high" alt={profile.fullName || site.brand}/>}
        <KeyFlow/>
      </div>}
      <div className="leadCopy">
        <div className="caption">{site.role}</div>
        <h1>{site.title.map(line => <span key={line}>{line} </span>)}</h1>
        <p>{site.intro}</p>
        <div className="leadActions">
          {work && <a className="workIndex" href={workLink}>Explore my work ↓</a>}
          {visible("contact") && <a className="callLink" href="#contact">Book a call ↗</a>}
        </div>
      </div>
    </section>}
    {(visible("technical_stack") || visible("featured_projects")) && <div className="workCover">
      {visible("technical_stack") && <ToolStrip/>}
      {visible("featured_projects") && <section id="work" tabIndex={-1} className="chapter selected">
        <div className="row"><h2>{site.sections.featured_projects}</h2>
          {visible("project_library") && <a className="inline" href="#project_library">All projects ↗</a>}</div>
        <ProjectShowcase overview/>
      </section>}
    </div>}
    {caseOpen && <CaseDetails slug={hash.slice(10)}/> }
    <Topics section="services"/>
    {visible("automation_lab") && demo && <section id="lab" tabIndex={-1} className="chapter">
      <div>
        <h2>{site.sections.automation_lab}</h2>
        <nav className="stages" aria-label="Simulations">{simulations.map(d=>
          <a key={d.name} aria-current={demo===d?"true":undefined}
            href={"#demo/"+encodeURIComponent(d.name)}>{d.name}</a>)}</nav>
      </div>
      <AgentDemo key={demo.name} demo={demo}/>
    </section>}
    <Topics section="methodology"/>
    <Topics section="risk"/>
    {about && <div id="about_me" tabIndex={-1}>
      {visible("about_me") && <section className="chapter"><h2>A little about me</h2><ProfessionalProfile/></section>}
      <Topics section="experience"/><Topics section="principles"/>
      <Topics section="education"/><Topics section="certifications"/>
      {visible("resources") && site.lists.resources.map(r=><a key={r.file} href={r.file} download>{r.label} ↓</a>)}
    </div>}
    <Topics section="faq"/>
    {visible("contact") && <section id="contact" className="chapter" tabIndex={-1}>
      <div><Invitation/>
        {!live && !preview && profile?.email && <p>Email me to arrange a call. Online booking is currently unavailable.</p>}
      </div>
      {(live || preview) && <Scheduler estimate={estimate}/>}
    </section>}
  </>
}

export function PersonalOS({hash,estimate}:{hash:string;estimate:string}){
  const library = visible("project_library") && (hash==="#project_library" || hash.startsWith("#project_library/"));
  const target = hash.startsWith("#/project/") || (library && hash.includes("/")) ? "case" :
    hash.startsWith("#demo/") || hash==="#/demos" || hash==="#automation_lab" ? "lab" :
    hash==="#featured_projects" ? "work" : hash==="#/tools" ? "tools" :
    hash==="#discovery" ? "contact" : hash.slice(1) || "hero";
  const [theme,setTheme]=useState(document.documentElement.dataset.theme || "system");
  useEffect(()=>{
    if(!hash) { window.scrollTo(0,0); return; }
    const section = document.getElementById(target) ?? document.getElementById("main");
    section?.focus({preventScroll:true});
    section?.scrollIntoView({block:"start"});
  },[hash,target]);
  return <div className="osRoot">
    <a className="jump" href="#main" onClick={e=>{e.preventDefault();document.getElementById("main")?.focus()}}>Skip to content</a>
    <header className="osBar">
      <a className="osIdentity" href="#hero" aria-label={site.brand + " home"}>
        <Monogram/>
        <span>{site.brand.replace(" Joseph ", " ")}</span>
      </a>
      <nav className="topNav" aria-label="Portfolio">
        {panels.map(([label,url,enabled])=>enabled &&
          <a key={url} href={url} aria-current={url==="#"+target || (label==="Work" && (library || target==="case")) ? "location":undefined}>{label}</a>)}
      </nav>
      <div className="osBarActions">
        {profile?.availability && <span className="availability">{profile.availability}</span>}
        <label className="osTheme" title="Color theme"><span aria-hidden="true">◐</span>
          <select aria-label="Color theme" value={theme} onChange={e=>{
            const value=e.target.value;
            setTheme(value);
            document.documentElement.dataset.theme=value;
            try{localStorage.setItem("portfolio-theme",value)}catch{}
          }}><option value="system">System</option><option value="light">Light</option><option value="dark">Dark</option></select>
        </label>
        {visible("contact") && <a className="osContact" href="#contact" aria-current={target==="contact"?"location":undefined}>{live?"Book a call":"Let’s talk"} ↗</a>}
      </div>
    </header>
    <div className="osFrame">
      <main id="main" className="osMain" tabIndex={-1}>
        {library ? <section id="project_library" tabIndex={-1} className="page">
          <h1>All projects</h1>
          <ProjectShowcase/>
          {target==="case" && <CaseDetails library slug={hash.slice("#project_library/".length)}/>}
        </section> : <div id="hero" tabIndex={-1}><Overview hash={hash} estimate={estimate}/></div>}
      </main>
      {(profile?.github || profile?.linkedin) && <footer className="socialLinks">
        {profile.github && <a href={profile.github}>GitHub ↗</a>}
        {profile.linkedin && <a href={profile.linkedin}>LinkedIn ↗</a>}
      </footer>}
    </div>
  </div>
}

import { useEffect, useState, type CSSProperties } from "react";
import { profile, site, visible, projects, accessibleProject, demos, preview } from "./content";
import { ProjectShowcase, ProjectCaseStudy } from "./Projects";
import { ProfessionalProfile, ToolStrip } from "./Profile";
import { Scheduler, live } from "./Scheduler";
import { AgentDemo } from "./Lab";

import { moveWorkflow } from "./WorkflowIllustration";
import { KeyFlow } from "./KeyFlow";
import { Arrow, EndingsToggle, HeroFigure, Key, useEndings } from "./HeroScene";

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
function Topics({section}:{section:"risk"|"principles"|"experience"|"education"|"certifications"}){
  if(!visible(section)) return null;
  return <section className="chapter" id={section} tabIndex={-1}>
    <h2>{site.sections[section]}</h2>
    <div className="steps">
      {site.lists[section].map(({heading,text},i)=>
        <div key={i}><div>{heading && <h3>{heading}</h3>}<p>{text}</p></div></div>)}
    </div>
  </section>
}
function Services(){
  if(!visible("services")) return null;
  return <section className="chapter services" id="services" tabIndex={-1}>
    <h2>{site.sections.services}</h2>
    <ul>{site.lists.services.map(({heading="",text},i)=><li key={i}>
      <Key cap={(["white","dark","lime"] as const)[i%3]} icon={heading}/>
      <h3>{heading}</h3><p>{text}</p>
    </li>)}</ul>
  </section>
}
function Process(){
  if(!visible("methodology")) return null;
  return <section className="chapter process" id="methodology" tabIndex={-1}>
    <h2>{site.sections.methodology}</h2>
    <ol>{site.lists.methodology.map(({heading,text},i)=><li key={i} style={{"--step":i} as CSSProperties}>
      <span className="stop" aria-hidden="true">{i+1}</span><h3>{heading}</h3><p>{text}</p>
    </li>)}</ol>
  </section>
}
function Faq(){
  if(!visible("faq")) return null;
  const items = site.lists.faq, half = Math.ceil(items.length/2);
  return <section className="chapter faq" id="faq" tabIndex={-1}>
    <h2>{site.sections.faq}</h2>
    <div className="topics">{[items.slice(0,half),items.slice(half)].map((column,c)=><div key={c}>
      {column.map(({heading,text},i)=><details key={i}><summary>{heading}</summary><p>{text}</p></details>)}
    </div>)}</div>
  </section>
}
function About(){
  return <section className="chapter aboutMe">
    {profile?.image && <img src={profile.image} loading="lazy" width="1086" height="1086" alt={"Portrait of "+(profile.fullName || site.brand)}/>}
    <div>
      <h2>A little about me</h2>
      <ProfessionalProfile/>
      {visible("principles") && <div className="decisions" id="principles" tabIndex={-1}>
        <h3>{site.sections.principles}</h3>
        <dl>{site.lists.principles.map(({heading,text},i)=><div key={i}><dt>{heading}</dt><dd>{text}</dd></div>)}</dl>
      </div>}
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

const displayName = site.brand.replace(" Joseph ", " ");
const headline = site.titleEndings.length
  ? site.title.join(" ") + " " + new Intl.ListFormat("en").format(site.titleEndings) + "."
  : undefined;

function Lead(){
  const {hero, index: ending, playing, toggle} = useEndings(site.titleEndings.length);
  const scene = profile?.image === "/images/mark-joseph-verdadero.jpg";
  const toggleButton = site.titleEndings.length > 1 && <EndingsToggle playing={playing} onClick={toggle}/>;
  return <section ref={hero} className={scene ? "lead scene" : "lead"} onPointerMove={scene ? undefined : moveWorkflow} onPointerLeave={scene ? undefined : moveWorkflow}>
      <div className="leadCopy">
        <div className="leadIdentity"><strong>{displayName}</strong> {site.role}</div>
        <h1 aria-label={headline}>
          {site.title.map(line => <span key={line}>{line} </span>)}
          {headline && <span className="leadEnding" aria-hidden="true">
            {site.titleEndings.map((text, i) => <span key={text} className={i === ending ? "active" : undefined}>{text}.</span>)}
          </span>}
        </h1>
        {site.intro && <p>{site.intro}</p>}
        <div className="leadActions">
          {visible("contact") && <a href="#contact">Let’s talk <Arrow/></a>}
          {work && <a href={workLink}>Explore my work <Arrow down/></a>}
        </div>
        {scene && (profile?.tagline || profile?.location) && <ul className="leadFacts">
          {[profile.tagline, profile.location].filter(Boolean).map(fact => <li key={fact}>{fact}</li>)}
        </ul>}
      </div>
      {!scene && toggleButton}
      {scene ? <HeroFigure name={site.brand} index={ending} task={site.titleEndings[ending]}>{toggleButton}</HeroFigure> : <div className="leadPortrait">
        <Monogram/>
        {profile?.image && <img src={profile.image} fetchPriority="high" alt={profile.fullName || site.brand}/>}
        <KeyFlow/>
      </div>}
    </section>
}

function Overview({hash,estimate}:{hash:string;estimate:string}){
  const demo = simulations.find(d=>hash==="#demo/"+encodeURIComponent(d.name)) ?? inquiry ?? simulations[0];
  const caseOpen = hash.startsWith("#/project/");
  return <>
    {visible("hero") && <Lead/>}
    {(visible("technical_stack") || visible("featured_projects")) && <div className="workCover">
      {visible("technical_stack") && <ToolStrip/>}
      {visible("featured_projects") && <section id="work" tabIndex={-1} className="chapter selected">
        <div className="row"><h2>{site.sections.featured_projects}</h2>
          {visible("project_library") && <a className="inline" href="#project_library">All projects ↗</a>}</div>
        <ProjectShowcase overview/>
      </section>}
    </div>}
    {caseOpen && <CaseDetails slug={hash.slice(10)}/> }
    <Services/>
    {visible("automation_lab") && demo && <section id="lab" tabIndex={-1} className="chapter">
      <div>
        <h2>{site.sections.automation_lab}</h2>
        <nav className="stages" aria-label="Simulations">{simulations.map(d=>
          <a key={d.name} aria-current={demo===d?"true":undefined}
            href={"#demo/"+encodeURIComponent(d.name)}>{d.name}</a>)}</nav>
      </div>
      <AgentDemo key={demo.name} demo={demo}/>
    </section>}
    <Process/>
    <Topics section="risk"/>
    {about && <div id="about_me" tabIndex={-1}>
      {visible("about_me") ? <About/> : <Topics section="principles"/>}
      <Topics section="experience"/>
      <Topics section="education"/><Topics section="certifications"/>
      {visible("resources") && site.lists.resources.map(r=><a key={r.file} href={r.file} download>{r.label} ↓</a>)}
    </div>}
    <Faq/>
    {visible("contact") && <section id="contact" className="chapter" tabIndex={-1}>
      <div><Invitation/>
        {!live && !preview && profile?.email && <p>Email me to arrange a call. Online booking is currently unavailable.</p>}
      </div>
      {(live || preview) && <Scheduler estimate={estimate}/>}
    </section>}
  </>
}

/** The homepage section under the upper part of the screen, so the menu follows the scroll. */
function useCurrentSection(hash:string){
  const [current,setCurrent] = useState("");
  useEffect(()=>{
    let frame = 0;
    const measure = () => {
      frame = 0;
      const line = innerHeight*.4;
      let found = "";
      for(const id of ["work","case","services","lab","methodology","risk","about_me","faq","contact"]){
        const top = document.getElementById(id)?.getBoundingClientRect().top;
        if(top!==undefined && top<=line) found = id==="case" ? "work" : id;
      }
      setCurrent(found==="work" ? workLink.slice(1) : found);
    };
    const schedule = () => { frame ||= requestAnimationFrame(measure); };
    schedule();
    addEventListener("scroll",schedule,{passive:true});
    addEventListener("resize",schedule);
    return () => { cancelAnimationFrame(frame); removeEventListener("scroll",schedule); removeEventListener("resize",schedule); };
  },[hash]);
  return current;
}

export function PersonalOS({hash,estimate}:{hash:string;estimate:string}){
  const library = visible("project_library") && (hash==="#project_library" || hash.startsWith("#project_library/"));
  const target = hash.startsWith("#/project/") || (library && hash.includes("/")) ? "case" :
    hash.startsWith("#demo/") || hash==="#/demos" || hash==="#automation_lab" ? "lab" :
    hash==="#featured_projects" ? "work" : hash==="#/tools" ? "tools" :
    hash==="#discovery" ? "contact" : hash.slice(1) || "hero";
  const current = useCurrentSection(hash);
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
        <Monogram/><span>{displayName}</span>
      </a>
      <nav className="topNav" aria-label="Portfolio">
        {panels.map(([label,url,enabled])=>enabled &&
          <a key={url} href={url} aria-current={(library ? label==="Work" : url==="#"+current) ? "location":undefined}>{label}</a>)}
      </nav>
      <div className="osBarActions">
        {profile?.availability && <span className="availability">{profile.availability}</span>}
        {visible("contact") && <a className="osContact" href="#contact" aria-current={!library && current==="contact"?"location":undefined}>{live?"Book a call":"Contact"}</a>}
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

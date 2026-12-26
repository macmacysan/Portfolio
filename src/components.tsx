import { Architecture } from "./Architecture";
import { useState } from "react";
import { profile, site, visible } from "./content";

export function ReportingExample({title, stages}: {title: string; stages: [string,string][]}) {
  const [stage, inspect] = useState(0);
  const [branch, select] = useState(1);
  const branches = [1, 2, 3, 4, 5];
  return <figure className="reportExample">
    <figcaption>{title}</figcaption>
    <div className="routeMap">
      <div className="branchInputs">{branches.map(n =>
        <button key={n} aria-label={`Branch ${n}`} aria-pressed={branch === n} onClick={() => {select(n);inspect(0)}}>
          <span>Branch </span>{String(n).padStart(2, "0")}
        </button>)}</div>
      <svg viewBox="0 0 100 250" preserveAspectRatio="none" aria-hidden="true">
        {[...branches.filter(n => n !== branch), branch].map(n =>
          <path key={n} pathLength="1" className={branch === n ? "selected" : ""} d={`M0 ${n * 50 - 25} H22 Q40 ${n * 50 - 25} 50 ${(n * 50 + 100) / 2} T80 125 H100`} />)}
      </svg>
      <svg className="phoneRoutes" viewBox="0 0 100 40" preserveAspectRatio="none" aria-hidden="true">
        {[...branches.filter(n => n !== branch), branch].map(n =>
          <path key={n} pathLength="1" className={branch === n ? "selected" : ""} d={`M${n*20-10} 0 V10 Q${n*20-10} 20 ${(n*20+40)/2} 20 T50 30 V40`} />)}
      </svg>
      <button className="reportNode" onClick={()=>inspect(stages.length-1)} aria-label="Inspect the shared dashboard">
        <svg viewBox="0 0 110 60" aria-hidden="true">
          {[42,26,39,48,29].map((v,i)=><rect key={i} x={i*22+3} y={56-v} width="14" height={v} rx="2" fill={branch===i+1?"var(--accent)":"var(--muted)"}/>)}
        </svg>Shared dashboard</button>
    </div>
    <div className="stages">{stages.map(([name],i)=>
      <button key={name} aria-pressed={stage===i} onClick={()=>inspect(i)}>{name}</button>)}</div>
    <p role="status">{stages[stage][1].replace("{branch}",String(branch))}</p>
    <small>Interactive illustration · Sample data</small>
  </figure>;
}
export function Hero() {
  return <section id="hero" className="hero">
    <div>
    <p className="eyebrow">{site.role}</p>
    <h1><span>I build intelligent</span><span>systems for real work.</span></h1>
    {site.intro && <p className="intro">{site.intro}</p>}
    {profile?.availability && <p className="heroAvailability">{profile.availability}</p>}
    <div className="actions">
      {visible("contact") && <a className="primary" href="#discovery">Book a free discovery call <span aria-hidden="true">&nbsp;&#8599;</span></a>}
    </div>
    {profile?.tagline && <p className="proof">
      {profile.tagline.split(/(\d+ years?| [·/] )/).map((part, i) => {
        if (part === " / " || part === " · ") return <span key={i}>{part}</span>;
        return i % 2 ? <strong key={i}>{part}</strong> : part;
      })}
    </p>}
    </div>
    <Architecture />
  </section>;
}

type Demo = Extract<import("./types").Demo, { kind: "simulation" }>;
export function Workflow({
  steps,
  active,
  select,
}: {
  steps: Demo["steps"];
  active: number;
  select: (n: number) => void;
}) {
  return (
    <div className="workflow">
      {steps.map(([title], i) => (
        <button key={i} aria-pressed={active === i} onClick={() => select(i)}>
          {i + 1} / {title}
        </button>
      ))}
    </div>
  );
}
export function ExecutionVisualizer({ demo }: { demo: Demo }) {
  const [step, setStep] = useState(-1);
  const [choice, choose] = useState(0);
  const scenario = demo.scenarios?.[choice];
  const steps = scenario?.steps ?? demo.steps;
  const done = step === steps.length-1;
  return <>
    {demo.scenarios && <div className="stages">{demo.scenarios.map(({label},i)=>
      <button key={label} aria-pressed={i===choice} onClick={()=>{choose(i);setStep(-1)}}>{label}</button>)}</div>}
    <Workflow steps={steps} active={step} select={setStep}/>
    <p role="status">{steps[Math.max(0,step)][1]}</p>
    {done && scenario && <p className="decision"><strong>Engineering note</strong> {scenario.note}</p>}
    <button className="secondary" onClick={()=>setStep(step<0 ? steps.length-1 : done ? 0 : step+1)}>
      {step<0?"Run simulation":done?"Inspect from start":"Next step"} →
    </button>
    <button className="reset" onClick={()=>{choose(0);setStep(-1)}}>Reset</button>
  </>;
}
export function Skills({ items }: { items: string[] }) {
  return (
    <ul className="skills">
      {items.map((s) => (
        <li key={s}>{s}</li>
      ))}
    </ul>
  );
}
export function Timeline({ items }: { items: string[] }) {
  return (
    <ol>
      {items.map((s) => (
        <li key={s}>{s}</li>
      ))}
    </ol>
  );
}
export function Downloads({
  items,
}: {
  items: { label: string; file: string }[];
}) {
  return (
    <ul>
      {items.map((r) => (
        <li key={r.file}>
          <a href={r.file} download>
            {r.label} ↓
          </a>
        </li>
      ))}
    </ul>
  );
}

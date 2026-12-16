import { live } from "./Scheduler";
import { Architecture } from "./Architecture";
import { useState } from "react";
import { heroProject, profile, site, visible } from "./content";

export function ReportingExample() {
  const [branch, select] = useState(1);
  const branches = [1, 2, 3, 4, 5];
  return <figure className="reportExample">
    <figcaption>Interactive example</figcaption>
    <div className="routeMap">
      <div className="branchInputs">{branches.map(n =>
        <button key={n} aria-label={`Branch ${n}`} aria-pressed={branch === n} onClick={() => select(n)}>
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
      <div className="reportNode"><svg key={branch} viewBox="0 0 32 32" aria-hidden="true">
        <path d="M4 3v25h25"/>
        <path d="M10 23v-7"/><path d="M17 23V9"/><path d="M24 23V5"/>
      </svg>Central report</div>
    </div>
    <p role="status">Selected route · A sale from branch {branch} flows into the central report.</p>
  </figure>;
}
export function Hero() {
  return <section id="hero" className="hero">
    <div>
    <p className="eyebrow">{site.role}</p>
    <h1>{site.title.map(line => <span key={line}>{line}</span>)}</h1>
    {site.intro && <p className="intro">{site.intro}</p>}
    {profile?.availability && <p className="heroAvailability">{profile.availability}</p>}
    <div className="actions">
      {visible("contact") && <a className="primary" href={!live && profile?.email ? "mailto:" + profile.email : "#discovery"}>{!live && profile?.email ? "Email me" : "Free discovery call"} <span aria-hidden="true">&nbsp;&#8599;</span></a>}
      {heroProject?.publication === "published" ?
        <a href={"#/project/" + heroProject.slug}>{heroProject.title} ↗</a> :
        visible("featured_projects") && <a href="#featured_projects">See my work</a>}
    </div>
    {profile?.tagline && <p className="proof">{profile.tagline.split(/(\d+ years?| · )/).map((part,i)=>part === " · " ? <span key={i}>{part}</span> : i%2 ? <strong key={i}>{part}</strong> : part)}</p>}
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
  return (
    <>
      <Workflow steps={demo.steps} active={step} select={setStep} />
      <p role="status">
        {demo.steps[step]?.[1] ?? "Choose a step or run the example."}
      </p>
      <button
        className="primary"
        onClick={() => setStep((step + 1) % demo.steps.length)}
      >
        {step < 0
          ? "Run simulation"
          : step === demo.steps.length - 1
            ? "Replay simulation"
            : "Next step"}{" "}
        →
      </button>
    </>
  );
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

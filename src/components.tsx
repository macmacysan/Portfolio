import { useState } from "react";
import { projects, site, visible } from "./content";
import { SignalFigure, ProjectFigure } from "./Figures";
export function Hero() {
  return (
    <section id="hero" className="hero">
      <div>
        <p className="eyebrow">
          <span className="dot" /> {site.role}
        </p>
        <h1>
          {site.title.map((line, i) => (
            <span key={line} className={i ? "accent" : ""}>
              {line}
            </span>
          ))}
        </h1>
        <p className="intro">{site.intro}</p>
        <div className="actions">
          {visible("featured_projects") && (
            <a className="primary" href="#featured_projects">
              Explore projects ↗
            </a>
          )}
          {visible("automation_lab") && (
            <a href="#automation_lab">
              Open lab <b>→</b>
            </a>
          )}
        </div>
      </div>
      <SignalFigure />
    </section>
  );
}
export function ProjectShowcase({ featured = false }: { featured?: boolean }) {
  return (
    <div>
      {projects
        .filter((p) => !featured || p.featured)
        .map((p, i) => (
          <a className="project" href={"#/project/" + p.slug} key={p.slug}>
            <span className="index">{String(i + 1).padStart(2, "0")} /</span>
            {featured && (
              <div className="thumbnail">
                <ProjectFigure kind={p.figure} />
              </div>
            )}
            <div>
              <small>{p.category}</small>
              <h3>{p.title}</h3>
              {featured && <p>{p.summary}</p>}
            </div>
            <span className="arrow">↗</span>
          </a>
        ))}
    </div>
  );
}
export function ProjectCaseStudy({
  project: p,
}: {
  project: (typeof projects)[number];
}) {
  return (
    <article className="study">
      <a
        href={
          visible("project_library") ? "#project_library" : "#featured_projects"
        }
      >
        ← Projects
      </a>
      <p className="eyebrow">{p.category}</p>
      <h1>{p.title}</h1>
      <p className="intro">{p.summary}</p>
      <ProjectFigure kind={p.figure} />
      {p.body
        .trim()
        .split(/\r?\n\s*\r?\n/)
        .map((s, i) =>
          s.startsWith("## ") ? (
            <h2 key={i}>{s.slice(3)}</h2>
          ) : (
            <p key={i}>{s}</p>
          ),
        )}
    </article>
  );
}
type Demo = (typeof site.demos)[number];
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
        {demo.steps[step]?.[1] ?? "Ready to run the sample event."}
      </p>
      <button
        className="primary"
        onClick={() => setStep((step + 1) % demo.steps.length)}
      >
        {step < 0
          ? "Run simulation"
          : step === demo.steps.length - 1
            ? "Replay simulation"
            : "Execute next step"}{" "}
        →
      </button>
    </>
  );
}
export function AgentDemo({ demo }: { demo: Demo }) {
  return (
    <article>
      <small>LOCAL SIMULATION</small>
      <h3>{demo.name}</h3>
      <ExecutionVisualizer demo={demo} />
    </article>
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
export function ContactForm() {
  const [saved, setSaved] = useState(false);
  return (
    <form
      onChange={() => setSaved(false)}
      onSubmit={(e) => {
        e.preventDefault();
        const fields = new FormData(e.currentTarget);
        if (site.contactEmail) {
          location.href =
            "mailto:" +
            encodeURIComponent(site.contactEmail) +
            "?subject=" +
            encodeURIComponent(
              "Portfolio inquiry from " + fields.get("email"),
            ) +
            "&body=" +
            encodeURIComponent(String(fields.get("message")));
          return;
        }
        const url = URL.createObjectURL(
          new Blob([fields.get("email") + "\n\n" + fields.get("message")], {
            type: "text/plain",
          }),
        );
        const a = document.createElement("a");
        a.href = url;
        a.download = "portfolio-message.txt";
        a.click();
        setTimeout(() => URL.revokeObjectURL(url), 1000);
        setSaved(true);
      }}
    >
      <label>
        Your email
        <input type="email" name="email" required />
      </label>
      <label>
        Message
        <textarea name="message" required rows={4} />
      </label>
      <button className="primary">
        {site.contactEmail ? "Open email draft" : "Download message draft"}
      </button>
      <span role="status">{saved ? "Draft prepared for download." : ""}</span>
    </form>
  );
}

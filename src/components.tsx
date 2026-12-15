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
          <path key={n} className={branch === n ? "selected" : ""} d={`M0 ${n * 50 - 25} H22 Q40 ${n * 50 - 25} 50 ${(n * 50 + 100) / 2} T80 125 H100`} />)}
      </svg>
      <svg className="phoneRoutes" viewBox="0 0 100 40" preserveAspectRatio="none" aria-hidden="true">
        {[...branches.filter(n => n !== branch), branch].map(n =>
          <path key={n} className={branch === n ? "selected" : ""} d={`M${n*20-10} 0 V10 Q${n*20-10} 20 ${(n*20+40)/2} 20 T50 30 V40`} />)}
      </svg>
      <div className="reportNode"><svg viewBox="0 0 32 32" aria-hidden="true"><path d="M4 3v25h25M10 23v-7m7 7V9m7 14V5"/></svg>Central report</div>
    </div>
    <p role="status">Selected route · A sale from branch {branch} flows into the central report.</p>
  </figure>;
}
export function Hero() {
  return <section id="hero" className="hero">
    <h1>{site.title.map(line => <span key={line}>{line}</span>)}</h1>
    {site.intro && <p className="intro">{site.intro}</p>}
    {profile?.availability && <p className="heroAvailability">{profile.availability}</p>}
    <div className="actions">
      {visible("contact") && <a className="primary" href="#contact">Discuss your project <span aria-hidden="true">&nbsp;&#8599;</span></a>}
      {heroProject && <a href={visible("featured_projects") ? "#featured_projects" : "#/project/" + heroProject.slug}>See my work</a>}
    </div>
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
        if (profile?.email) {
          location.href =
            "mailto:" +
            encodeURIComponent(profile?.email) +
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
        {profile?.email ? "Open email draft" : "Download message draft"}
      </button>
      <span role="status">{saved ? "Draft prepared for download." : ""}</span>
    </form>
  );
}

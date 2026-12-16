import { WorkflowHero } from "./WorkflowHero";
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
    <div>
    <p className="eyebrow">{site.role}</p>
    <h1>{site.title.map(line => <span key={line}>{line}</span>)}</h1>
    {site.intro && <p className="intro">{site.intro}</p>}
    {profile?.availability && <p className="heroAvailability">{profile.availability}</p>}
    <div className="actions">
      {visible("contact") && <a className="primary" href="#contact">Work with me <span aria-hidden="true">&nbsp;&#8599;</span></a>}
      {(visible("featured_projects") || heroProject) && <a href={visible("featured_projects") ? "#featured_projects" : "#/project/" + heroProject?.slug}>See my work</a>}
    </div>
    {profile?.tagline && <p className="proof">{profile.tagline.split(/(\d+ years?)/).map((part,i)=>i%2 ? <strong key={i}>{part}</strong> : part)}</p>}
    </div>
    <WorkflowHero />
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
export function ContactForm({estimate}: {estimate:string}) {
  const direct = import.meta.env.VITE_CONTACT_ENABLED === "true";
  const [status, setStatus] = useState<"ready" | "sending" | "sent" | "failed" | "saved">("ready");
  const busy = status === "sending";
  return (
    <form
      onChange={() => setStatus("ready")}
      onSubmit={async (e) => {
        e.preventDefault();
        if (busy) return;
        const form = e.currentTarget;
        const fields = new FormData(form);
        if (direct) {
          setStatus("sending");
          try {
            const response = await fetch("/api/contact", {
              method: "POST",
              mode: "same-origin",
              redirect: "error",
              headers: {"Content-Type": "application/json"},
              body: JSON.stringify(Object.fromEntries(fields)),
              signal: AbortSignal.timeout(15000),
            });
            if (!response.ok || (await response.json()).ok !== true) throw Error();
            form.reset();
            setStatus("sent");
          } catch {
            setStatus("failed");
          }
          return;
        }
        const body = Array.from(fields.entries()).filter(([,v])=>v)
          .map(([key,value])=>key + ": " + value).join("\n\n");
        if (profile?.email) {
          location.href =
            "mailto:" +
            encodeURIComponent(profile?.email) +
            "?subject=" +
            encodeURIComponent(
              "Portfolio inquiry from " + fields.get("email"),
            ) +
            "&body=" +
            encodeURIComponent(body);
          return;
        }
        const url = URL.createObjectURL(
          new Blob([body], {
            type: "text/plain",
          }),
        );
        const a = document.createElement("a");
        a.href = url;
        a.download = "portfolio-message.txt";
        a.click();
        setTimeout(() => URL.revokeObjectURL(url), 1000);
        setStatus("saved");
      }}
    >
      <label>Your name<input name="Name" disabled={busy} maxLength={100} autoComplete="name" required /></label>
      <label>
        Your email
        <input type="email" name="email" disabled={busy} maxLength={254} required />
      </label>
      <label>
        Your message
        <textarea name="message" disabled={busy} maxLength={3000} required rows={3} />
      </label>
      {estimate && <label>Estimate (edit or clear to remove)<textarea key={estimate} name="Estimate" rows={6} defaultValue={estimate}/></label>}
      {profile?.email && (!direct || status === "failed") && <p>{direct ? "Email me directly at " : "Send the draft from your email app or write to "} <a href={"mailto:" + profile.email}>{profile.email}</a>.</p>}
      <button className="primary" disabled={busy}>
        {busy ? "Sending…" : direct ? "Send inquiry" : profile?.email ? "Open email draft" : "Download message draft"}
      </button>
      <span role="status">{status === "saved" ? "Draft prepared for download." :
        status === "sent" ? "Thanks, your inquiry was sent." :
        status === "failed" ? "Delivery couldn’t be confirmed. Your message is still here." : ""}</span>
    </form>
  );
}

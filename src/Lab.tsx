import { useState } from "react";
import type { Demo } from "./types";
import { ExecutionVisualizer, Workflow } from "./components";
function Explorer({ demo }: { demo: Extract<Demo, { kind: "workflow" }> }) {
  const [step, setStep] = useState(0);
  return (
    <>
      <Workflow steps={demo.steps} active={step} select={setStep} />
      <p role="status">{demo.steps[step][1]}</p>
    </>
  );
}
function ChoiceDemo({ demo }: { demo: Extract<Demo, { kind: "form" }> }) {
  const [result, setResult] = useState("");
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        setResult(
          demo.choices[Number(new FormData(e.currentTarget).get("choice"))]
            .result,
        );
      }}
    >
      <label>
        {demo.prompt}
        <select name="choice">
          {demo.choices.map((c, i) => (
            <option key={i} value={i}>
              {c.label}
            </option>
          ))}
        </select>
      </label>
      <button>Run example</button>
      <output>{result}</output>
    </form>
  );
}
function Conversation({
  demo,
}: {
  demo: Extract<Demo, { kind: "chat" | "webhook" }>;
}) {
  const [messages, setMessages] = useState<string[]>([]),
    [busy, setBusy] = useState(false);
  if (demo.kind === "webhook" && (!demo.enabled || !demo.endpoint))
    return <p>Integration disabled.</p>;
  return (
    <>
      <div role="log" aria-label="Interaction history">
        {messages.map((msg, i) => (
          <p key={i}>{msg}</p>
        ))}
      </div>
      <form
        onSubmit={async (e) => {
          e.preventDefault();
          const form = e.currentTarget;
          const input = String(new FormData(form).get("input")).trim();
          if (!input || busy) return;
          setMessages((m) => [...m, "You · " + input]);
          form.reset();
          if (demo.kind === "chat") {
            const reply =
              demo.replies.find((r) =>
                input.toLowerCase().includes(r.keyword.toLowerCase()),
              )?.reply ?? demo.fallback;
            setMessages((m) => [...m, "Simulator · " + reply]);
            return;
          }
          setBusy(true);
          try {
            const r = await fetch(demo.endpoint!, {
              method: "POST",
              redirect: "error",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ input }),
              signal: AbortSignal.timeout(15000),
            });
            if (!r.ok) throw Error();
            const body = await r.json();
            if (typeof body.reply !== "string") throw Error();
            setMessages((m) => [...m, "Response · " + body.reply]);
          } catch {
            setMessages((m) => [
              ...m,
              "Request failed. Check the integration and try again.",
            ]);
          } finally {
            setBusy(false);
          }
        }}
      >
        <label>
          {demo.prompt}
          <input name="input" required maxLength={2000} />
        </label>
        <button disabled={busy}>{busy ? "Sending…" : "Send"}</button>
      </form>
    </>
  );
}
function DocumentDemo() {
  const [result, setResult] = useState("");
  return (
    <form
      onSubmit={async (e) => {
        e.preventDefault();
        const file = new FormData(e.currentTarget).get("file");
        if (!(file instanceof File)) return;
        if (!file.name.toLowerCase().endsWith(".txt") || file.size > 1000000) {
          setResult("Choose a .txt file under 1 MB.");
          return;
        }
        try {
          const text = (await file.text()).trim();
          setResult(
            (text ? text.split(/\s+/u).length : 0) + " words in " + file.name,
          );
        } catch {
          setResult("File could not be read.");
        }
      }}
    >
      <label>
        Plain text document (up to 1 MB)
        <input type="file" name="file" accept=".txt,text/plain" required />
      </label>
      <button>Count words locally</button>
      <output>{result}</output>
    </form>
  );
}
export function AgentDemo({ demo }: { demo: Demo }) {
  let body;
  switch (demo.kind) {
    case "simulation":
      body = <ExecutionVisualizer demo={demo} />;
      break;
    case "workflow":
      body = <Explorer demo={demo} />;
      break;
    case "form":
      body = <ChoiceDemo demo={demo} />;
      break;
    case "document":
      body = <DocumentDemo />;
      break;
    default:
      body = <Conversation demo={demo} />;
  }
  return (
    <article>
      <small>
        {demo.kind === "webhook"
          ? demo.enabled && demo.endpoint
            ? "LIVE INTEGRATION"
            : "OFFLINE INTEGRATION"
          : "Browser simulation · Sample data only"}
      </small>
      <h3>{demo.name}</h3>
      {body}
    </article>
  );
}

import { useEffect, useState } from "react";

const examples = [
  {
    name: "Booking", message: "Could we talk on Thursday at 2 pm Manila time? I have 30 minutes.",
    steps: [
      ["AI extracts the time", "Thu, 2:00–2:30 pm · Manila"],
      ["Calendar checks availability", "30 minutes free"],
      ["Call booked", "Invite sent for Thursday at 2 pm"],
    ],
  },
  {
    name: "Email", message: "Our shipment arrived damaged. Can you replace order #1042?",
    steps: [
      ["AI reads the email", "Replacement request · #1042"],
      ["Ticket assigned", "Returns team · Damaged item"],
      ["Reply ready for review", "Could you send a photo of the damage?"],
    ],
  },
  {
    name: "Sales", message: "How did our five stores do today compared with yesterday?",
    steps: [
      ["Sales combined", "5 of 5 stores reported"],
      ["Totals compared", "Today $5,500 · Yesterday $5,000"],
      ["AI drafts a summary", "Sales rose 10% across all stores."],
    ],
  },
];

const motionQuery = "(prefers-reduced-motion: reduce)";
export function WorkflowHero() {
  const [index, setIndex] = useState(0);
  const [reduced, setReduced] = useState(() => matchMedia(motionQuery).matches);
  const [playing, setPlaying] = useState(!reduced);
  const [auto, setAuto] = useState(!reduced);
  const example = examples[index];
  const count = example.steps.length;
  const [step, setStep] = useState(reduced ? count : 0);

  useEffect(() => {
    const media = matchMedia(motionQuery);
    function change() {
      setReduced(media.matches);
      setPlaying(false);
      setAuto(false);
      setStep(count);
    }
    media.addEventListener("change", change);
    return () => media.removeEventListener("change", change);
  }, [count]);

  useEffect(() => {
    if (!playing) return;
    const timer = window.setTimeout(() => {
      if (step < count) {
        setStep(step + 1);
        if (!auto && step + 1 === count) setPlaying(false);
      } else {
        setIndex((index + 1) % examples.length);
        setStep(0);
      }
    }, step === count ? 3600 : 1250);
    return () => clearTimeout(timer);
  }, [playing, step, count, auto, index]);

  function run(i: number) {
    setAuto(false);
    setIndex(i);
    setStep(reduced ? count : 0);
    setPlaying(!reduced);
  }

  return <figure className="workflowHero" aria-label="Try a sample automation">
    <figcaption>Simulation · No data sent
      <svg viewBox="0 0 104 18" width="104" height="18" aria-hidden="true">
        {Array.from({length:25},(_,i) =>
          <path key={i} stroke={i <= step * 8 ? "var(--accent)" : "var(--line)"}
            strokeWidth="2" d={`M${4+i*4} 16v${i%8 ? -6 : -14}`}/>)}
      </svg>
    </figcaption>
    <div className="samples">
      {examples.map(({name}, i) =>
        <button key={name} aria-pressed={i === index} onClick={() => run(i)}>{name}</button>)}
    </div>
    <div aria-live={auto ? "off" : "polite"}>
      <blockquote>{example.message}</blockquote>
      <ol>
        {example.steps.map(([task,result], i) =>
          <li key={task} data-complete={i < step} aria-current={i === step ? "step" : undefined}>
            <svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true">
              <circle cx="12" cy="12" r="10"/>
              {i < step ? <path d="M7 12l3 3 7-7"/> : <circle cx="12" cy="12" r="2" fill="currentColor"/>}
            </svg>
            <div><strong>{task}</strong>
              <span>{i < step ? result : i === step ? (playing ? "Processing…" : "Paused") : "Waiting"}</span>
            </div>
          </li>)}
      </ol>
    </div>
    <div className="runControls">
      <button onClick={() => run(reduced ? (index + 1) % examples.length : index)}>{reduced ? "Show next example" : "Run this example"} <span aria-hidden="true">↗</span></button>
      {!reduced && <button disabled={!playing && step === count && !auto}
        onClick={() => setPlaying(!playing)}>{playing ? "Pause" : step < count || auto ? "Resume" : "Done"}</button>}
    </div>
  </figure>;
}
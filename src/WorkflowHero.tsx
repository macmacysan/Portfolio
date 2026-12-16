import { useEffect, useState } from "react";

import examples from "./heroExamples.json";

const motionQuery = "(prefers-reduced-motion: reduce)";
export function WorkflowExamples() {
  const [index, setIndex] = useState(0);
  const [reduced, setReduced] = useState(() => matchMedia(motionQuery).matches);
  const [playing, setPlaying] = useState(false);
  const example = examples[index];
  const [alternate, setAlternate] = useState(false);
  const scenario = example.choices[alternate ? 1 : 0];
  const steps = [example.request, scenario.check, scenario.result];
  const count = steps.length;
  const [step, setStep] = useState(count);

  useEffect(() => {
    const media = matchMedia(motionQuery);
    function change() {
      setReduced(media.matches);
      setPlaying(false);
      setStep(count);
    }
    media.addEventListener("change", change);
    return () => media.removeEventListener("change", change);
  }, [count]);

  useEffect(() => {
    if (!playing) return;
    const timer = window.setTimeout(() => {
      setStep(step + 1);
      if (step + 1 === count) setPlaying(false);
    }, 1250);
    return () => clearTimeout(timer);
  }, [playing, step, count]);

  function run(i: number, nextAlternate = false, instant = false) {
    setIndex(i);
    setAlternate(nextAlternate);
    setStep(reduced || instant ? count : 0);
    setPlaying(!reduced && !instant);
  }

  return <figure className="workflowHero" data-playing={playing} aria-label="Try a sample automation">
    <figcaption>Simulated examples · No data sent
      <svg viewBox="0 0 104 18" width="104" height="18" aria-hidden="true">
        {Array.from({length:25},(_,i) =>
          <path key={i} style={{transitionDelay: i <= step * 8 ? ((i - 1) % 8) * 45 + "ms" : "0ms"}} stroke={i <= step * 8 ? "var(--accent)" : "var(--line)"}
            strokeWidth="2" d={`M${4+i*4} 16v${i%8 ? -6 : -14}`}/>)}
      </svg>
    </figcaption>
    <div className="samples">
      {examples.map(({name}, i) =>
        <button key={name} aria-pressed={i === index} onClick={() => run(i)}>{name}</button>)}
    </div>
    <div aria-live="polite">
      <blockquote>{example.message}</blockquote>
      <ol>
        {steps.map(([task,result], i) =>
          <li key={task} data-complete={i < step} aria-current={i === step ? "step" : undefined}>
            <svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true">
              <circle cx="12" cy="12" r="10"/>
              {i < step ? <path pathLength="1" d="M7 12l3 3 7-7"/> : <circle cx="12" cy="12" r="2" fill="currentColor"/>}
            </svg>
            <div><strong>{task}</strong>
              <span>{result}</span>
            </div>
          </li>)}
      </ol>
    </div>
    <div className="runControls">
      <button onClick={() => run(index, !alternate, true)}>{scenario.action} <span aria-hidden="true">↻</span></button>
      {!reduced && (step === count
        ? <button onClick={() => run(index, alternate)}>Replay</button>
        : <button onClick={() => setPlaying(!playing)}>{playing ? "Pause" : "Resume"}</button>)}
    </div>
  </figure>;
}

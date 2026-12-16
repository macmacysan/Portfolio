import { useState } from "react";
import { heroProject, reportingSlug } from "./content";
import diagrams from "./architecture.json";

const routes = [
  "M55 60H330L382 112H665L705 152",
  "M295 25H525L587 87H704L769 152",
  "M1000 42H915L845 112V152",
];

function SignalPaths({ lower = false }: { lower?: boolean }) {
  return <svg className={lower ? "signals lower" : "signals"} viewBox="0 0 1040 160" aria-hidden="true">
    {routes.map(d => <path key={d} d={d} />)}
    <circle cx="55" cy="60" r="4"/><circle cx="330" cy="60" r="3"/>
    <circle cx="295" cy="25" r="4"/><circle cx="587" cy="87" r="3"/>
    <circle cx="1000" cy="42" r="4"/><circle cx="845" cy="112" r="3"/>
  </svg>;
}

const icons: Record<string,string> = {
  mail:"M2 5H22V19H2Z M2 5L12 13L22 5",
  data:"M3 6a9 4 0 1 0 18 0a9 4 0 1 0-18 0M3 6V18C3 23 21 23 21 18V6M3 12C3 17 21 17 21 12",
  file:"M5 2H15L20 7V22H5Z M14 2V8H20M9 12H16M9 16H14",
  spark:"M10 3Q11 12 20 13Q11 14 10 23Q9 14 1 13Q9 12 10 3ZM19 1V7M16 4H22",
  person:"M8 7a4 4 0 1 0 8 0a4 4 0 1 0-8 0M4 21C4 11 20 11 20 21",
  phone:"M6 2H18V22H6ZM11 19H13",
  store:"M3 10L5 3H19L21 10ZM5 10V21H19V10M9 21V14H14V21",
  chart:"M3 3V21H22M8 17V12M13 17V5M18 17V9",
  sync:"M3 10A9 9 0 0 1 19 6L21 9M21 3V9H15M21 14A9 9 0 0 1 5 18L3 15M3 21V15H9",
  check:"M4 12L10 18L21 6",
  clock:"M2 12a10 10 0 1 0 20 0a10 10 0 1 0-20 0M12 6V12L16 15",
};

const delivered = heroProject?.slug === reportingSlug && heroProject.publication === "published";
const views = diagrams.filter(view => delivered || view.name !== "Software");

function Connections({ nodes, outgoing = false }: { nodes: string[][]; outgoing?: boolean }) {
  return <svg className="connections" viewBox="0 0 300 36" preserveAspectRatio="none" aria-hidden="true">
    {nodes.map(([name], i) => {
      const x = (i + .5) * 300 / nodes.length;
      const start = outgoing ? 150 : x;
      const end = outgoing ? x : 150;
      const d = `M${start} 0 C${start} 27 ${end} 9 ${end} 36`;
      return <g key={name}>
        <path d={d}/>
        <path className="packet" pathLength="1" d={d}/>
      </g>;
    })}
  </svg>;
}

export function Architecture() {
  const [view, setView] = useState(views[0]);
  const [selected, select] = useState(view.core);
  const [playing, play] = useState(true);
  const software = view.name === "Software";

  function node(item: string[]) {
    const [name, icon] = item;
    return <button key={name} aria-pressed={selected === item} onClick={() => select(item)}>
      <svg viewBox="0 0 24 24" aria-hidden="true"><path d={icons[icon]}/></svg>
      {name}
    </button>;
  }

  return <figure className="workflowHero architecture" data-playing={playing}>
    <SignalPaths />
    <SignalPaths lower />
    <figcaption>System architecture <span>{software ? "Delivered" : "Concept"}</span></figcaption>
    <div className="samples">
      {views.map(v => <button key={v.name} aria-pressed={v === view}
        onClick={() => { setView(v); select(v.core); }}>{v.name}</button>)}
    </div>
    <div key={view.name} className="diagram">
      <div>{view.inputs.map(node)}</div>
      <Connections nodes={view.inputs}/>
      <div className="hub">{node(view.core)}</div>
      <Connections nodes={view.outputs} outgoing/>
      <div>{view.outputs.map(node)}</div>
    </div>
    <p className="nodeInfo" aria-live="polite" aria-atomic="true">
      <strong>{selected[0]}</strong> {selected[2]}
    </p>
    <div className="runControls">
      {software ? <a href={"#/project/" + reportingSlug}>View case study ↗</a> : <span>Select a node to explore</span>}
      <button aria-label={playing ? "Pause animation" : "Resume animation"} onClick={() => play(!playing)}>{playing ? "Pause" : "Resume"}</button>
    </div>
  </figure>;
}

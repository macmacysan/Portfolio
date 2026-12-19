import { useState } from "react";
import { heroProject, reportingSlug } from "./content";
import diagrams from "./architecture.json";

const icons: Record<string,string> = {
  mail:"M2 5H22V19H2Z M2 5L12 13L22 5",
  data:"M3 6a9 4 0 1 0 18 0a9 4 0 1 0-18 0M3 6V18C3 23 21 23 21 18V6M3 12C3 17 21 17 21 12",
  file:"M5 2H15L20 7V22H5Z M14 2V8H20M9 12H16M9 16H14",
  chip:"M5 5H19V19H5ZM9 9H15V15H9ZM9 2V5M15 2V5M9 19V22M15 19V22M2 9H5M2 15H5M19 9H22M19 15H22",
  draft:"M19 13V21H3V5H11M9 15L10 11L19 2L22 5L13 14Z",
  report:"M3 3H21V21H3ZM3 8H21M8 17V14M12 17V11M16 17V13",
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
  const software = view.name === "Software";

  function node(item: string[]) {
    const [name, icon] = item;
    return <button key={name} aria-pressed={selected === item} onClick={() => select(item)}>
      <svg viewBox="0 0 24 24" aria-hidden="true"><path d={icons[icon]}/></svg>
      {name}
    </button>;
  }

  return <figure className="workflowHero architecture" aria-label="Interactive workflow map">
    <figcaption className="systemCaption"><span>Workflow map</span><span>Browser simulation · Sample data</span></figcaption>
    <p className="diagramIntro">Choose a system to trace how a request becomes a useful outcome.</p>
    <div className="samples">
      {views.map(v => <button key={v.name} aria-pressed={v === view}
        onClick={() => { setView(v); select(v.core); }}>{v.name}</button>)}
    </div>
    <div key={view.name} className="diagram">
      <div role="group" aria-label="Inputs">{view.inputs.map(node)}</div>
      <Connections nodes={view.inputs}/>
      <div className="hub">{node(view.core)}</div>
      <Connections nodes={view.outputs} outgoing/>
      <div className="outputs" role="group" aria-label="Outputs">{view.outputs.map(node)}</div>
    </div>
    <p className="nodeInfo" aria-live="polite" aria-atomic="true">
      {selected[2]}
      <small>{software ? "Delivered" : "Concept"}</small>
    </p>
    {software && <a href={"#/project/" + reportingSlug}>View case study ↗</a>}
  </figure>;
}

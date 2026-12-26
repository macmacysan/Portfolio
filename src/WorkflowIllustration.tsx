import type { PointerEvent } from "react";

export function moveWorkflow(event: PointerEvent<HTMLElement>) {
  if (event.pointerType !== "mouse" || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const hero = event.currentTarget;
  const bounds = hero.getBoundingClientRect();
  const x = (event.clientX - bounds.left) / bounds.width - .5;
  const y = (event.clientY - bounds.top) / bounds.height - .5;
  hero.style.setProperty("--workflow-motion", event.type === "pointerleave" ? "none" :
    `translate(${x*6}px,${y*6}px)`);
}

const icons = {
  inquiry: "M2 3h20v14H9l-6 5v-5H2z M7 8h10M7 12h6",
  read: "M16 7a4 4 0 1 1-8 0 4 4 0 1 1 8 0 M4 21a8 7 0 0 1 16 0",
  record: "M5 2h10l5 5v15H5z M15 2v6h5 M9 12h7M9 16h5",
  reply: "M2 5h20v14H2z M2 6l10 8L22 6",
  notify: "M10 4a2 2 0 0 1 4 0q5 2 5 8l2 5H3l2-5q0-6 5-8 M10 20q2 3 4 0",
  automate: "M14 1 3 14h8l-1 9 11-13h-8z",
};
const manual = [
  ["inquiry","Inquiry"], ["read","Read"], ["record","Copy","to CRM"], ["reply","Write","reply"], ["notify","Notify","sales"],
] as const;

function node(x:number, y:number, icon:keyof typeof icons) {
  return <g transform={`translate(${x} ${y})`}>
    <rect x="-22" y="-22" width="44" height="44" rx="11" fill="var(--surface)" stroke="currentColor" strokeOpacity=".55"/>
    <g transform="translate(-12 -12)">
      <path d={icons[icon]} fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" strokeLinecap="round"/>
    </g>
  </g>;
}

export function WorkflowIllustration() {
  return <figure className="workflowIllustration" role="img"
    aria-label="Example customer inquiry. Before automation, staff read each message, copy details into the CRM, write a reply and notify sales. After automation, the workflow extracts and checks details, updates the CRM, drafts a reply and alerts the team. A person reviews the draft before sending.">
    <div className="caption">Before automation <span>Example inquiry</span></div>
    <svg viewBox="0 0 460 101" aria-hidden="true">
      <path d="M30 25H430" stroke="currentColor" opacity=".5" strokeWidth="1.5"/>
      {manual.map(([icon,label,detail],i) => <g key={icon} transform={`translate(${30+i*100} 0)`}>
        {node(0,25,icon)}
        <text y="74" textAnchor="middle">{label}{detail && <tspan x="0" dy="21">{detail}</tspan>}</text>
      </g>)}
    </svg>
    <p>Every inquiry needs manual handling.</p>
    <div className="caption">After automation</div>
    <svg className="automated" viewBox="0 0 460 166" aria-hidden="true">
      <g fill="none" stroke="currentColor" strokeWidth="2">
        <path d="M52 83H128 M172 83H271 M211 83C244 83 218 27 255 27H271 M211 83C244 83 218 139 255 139H271"/>
        <g className="signal" strokeWidth="5" strokeLinecap="round" strokeDasharray="1 110">
          <path pathLength="100" d="M52 83H128"/>
          <path pathLength="100" d="M172 83H271 M172 83H211C244 83 218 27 255 27H271 M172 83H211C244 83 218 139 255 139H271"/>
        </g>
      </g>
      {node(30,83,"inquiry")}
      {node(150,83,"automate")}
      {node(293,27,"record")}
      {node(293,83,"reply")}
      {node(293,139,"notify")}
      <g textAnchor="middle">
        <text x="30" y="134">Inquiry</text>
        <text x="150" y="134">Extract &amp; check</text>
      </g>
      <text x="328" y="33">Update CRM</text>
      <text x="328" y="89">Draft reply</text>
      <text x="328" y="145">Notify team</text>
    </svg>
    <p>Your team focuses on the customer. Automation handles the preparation.</p>
    <small>You review the reply before sending.</small>
  </figure>;
}

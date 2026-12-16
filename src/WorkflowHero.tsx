import { useEffect, useState } from "react";

const icons = {
  mail:"M-17-12H17V12H-17ZM-17-11L0 2L17-11",
  calendar:"M-15-12H15V15H-15ZM-15-4H15M-8-16V-9M8-16V-9M-6 5L-2 9L6 1",
  send:"M-17-3L17-15L6 16L-1 3ZM-1 3L17-15",
  list:"M-16-9L-13-6L-8-12M-16 1L-13 4L-8-2M-16 11L-13 14L-8 8M-2-9H16M-2 1H16M-2 11H16",
  chat:"M-16-13H16V9H-5L-13 16V9H-16ZM-9-5H9M-9 2H3",
  table:"M-16-14H16V14H-16ZM-16-5H16M-16 4H16M-5-5V14",
  chart:"M-16-14V14H17M-8 6V0M1 6V-12M10 6V-6",
};
const scenes = [
  { name:"booking", input:"Call request", icon:"mail", action:"AI reads dates",
    outputs:[["Call booked","calendar"],["Invite sent","send"]] },
  { name:"email", input:"New email", icon:"mail", action:"AI sorts mail",
    outputs:[["Task created","list"],["Reply drafted","chat"]] },
  { name:"sales", input:"Store sales", icon:"table", action:"AI finds trends",
    outputs:[["Sales report","chart"],["Team notified","send"]] },
] as const;

const routes = ["M90 140H155","M235 140H251Q268 140 268 123V89Q268 70 287 70H326",
  "M235 140H251Q268 140 268 157V191Q268 210 287 210H326"];

function NodeIcon({icon,label,x,y,delay}:{icon:keyof typeof icons,label:string,x:number,y:number,delay?:number}) {
  return <g transform={`translate(${x} ${y})`}>
    <rect className="node" x="-32" y="-30" width="64" height="60" rx="13"/>
    <path className="glyph" d={icons[icon]}/>
    {delay && <g transform="translate(27 -25)">
      <g className="receipt" style={{animationDelay:delay+"s"}}>
        <circle r="11"/><path d="M-5 0l3 3 7-7"/>
      </g>
    </g>}
    <text y="54">{label}</text>
  </g>;
}

export function WorkflowHero() {
  const [paused, setPaused] = useState(false);
  const [index, setIndex] = useState(0);
  const scene = scenes[index];
  useEffect(() => {
    const media = matchMedia("(prefers-reduced-motion: reduce)");
    const reset = () => { setPaused(false); setIndex(0); };
    media.addEventListener("change",reset);
    return () => media.removeEventListener("change",reset);
  },[]);
  return <figure className="workflowHero" data-paused={paused}>
    <svg viewBox="0 0 420 300" role="img" aria-label="Automation examples. AI reads requested dates to book a call and send an invite, sorts email into tasks and draft replies, or finds sales trends for a report and team notification.">
      <defs>
        <pattern id="workflowDots" width="16" height="16" patternUnits="userSpaceOnUse">
          <circle cx="8" cy="8" r="1" className="dot"/>
        </pattern>
      </defs>
      <rect x="6" y="6" width="408" height="288" fill="url(#workflowDots)"/>
      <path className="frame" d="M6 24V6h18M396 6h18v18M6 276v18h18M396 294h18v-18"/>
      {routes.map(d=><path key={d} className="wire" d={d}/>)}
      <g key={scene.name} className="sequence" data-scene={scene.name}
        onAnimationIteration={event => {
          if(event.currentTarget === event.target) setIndex(i => (i+1)%scenes.length);
        }}>
        {routes.map((d,i)=><path key={d} className="travel" pathLength="100" d={d}
          style={{animationDelay:[.2,1.65,2.05][i]+"s"}}/>)}
        <NodeIcon x={58} y={140} label={scene.input} icon={scene.icon}/>
        {scene.outputs.map(([label,icon],i)=>
          <NodeIcon key={icon} x={358} y={70+i*140} icon={icon} label={label} delay={2.65+i*.4}/>)}
        <text x="195" y="216" className="decision">{scene.action}</text>
      </g>
      <g transform="translate(195 140)">
        <circle className="focusRing" r="54"/>
        <circle className="processor" r="46"/>
        <circle className="lens" r="37"/>
        <path className="monogram" d="M-19 12v-24l10 16L2-12v24M2-12l8 24 9-24"/>
      </g>
    </svg>
    <button className="flowPlayback" aria-label={paused ? "Resume workflow animation" : "Pause workflow animation"}
      onClick={()=>setPaused(!paused)}/>
  </figure>;
}

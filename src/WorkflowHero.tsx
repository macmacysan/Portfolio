import { useEffect, useState } from "react";

const scenes = [
  { name: "booking", input: "Inquiry", output: "Booked" },
  { name: "email", input: "Inbox", output: "Tasks" },
  { name: "sales", input: "5 stores", output: "Report" },
];

function Input({ scene }: { scene: string }) {
  if (scene === "sales") return <>
    {[0,1,2,3,4].map(i => <g key={i} transform={`translate(16 ${12+i*21})`}>
      <rect className="node" width="84" height="17" rx="4"/>
      <circle cx="10" cy="8.5" r="3" fill="var(--accent)"/>
      <path d={`M21 8.5h${[35,24,48,31,42][i]}`}/>
      <path className="wire" d={`M84 8.5 Q96 8.5 105 ${50.5-i*21} H125`}/>
    </g>)}
  </>;
  return <>
    <path className="wire" d="M91 63H142"/>
    <rect className="node" x="25" y="36" width="66" height="54" rx="10"/>
    {scene === "booking" ? <g>
      <path d="M38 53h9l4-6h14l4 6h9v25H38Z"/>
      <circle cx="58" cy="65" r="8"/>
    </g> : <path d="M38 50h40v26H38ZM38 51l20 15 20-15"/>}
  </>;
}

function Output({ scene }: { scene: string }) {
  return <g transform="translate(242 33)">
    <rect className="node" width="72" height="60" rx="10"/>
    {scene === "booking" ? <>
      <path d="M1 17h70M20 -3v11M52 -3v11"/>
      <path className="check" pathLength="1" d="M23 37l9 9 18-19"/>
    </> : scene === "email" ? [15,30,45].map((y,i)=>
      <g key={y}><path d={`M30 ${y}h28`}/>
        <path className="check" pathLength="1" style={{animationDelay:(2.2+i*.35)+"s"}} d={`M11 ${y}l4 4 8-9`}/>
      </g>) : [18,28,21,37,31].map((h,i)=>
      <rect className="bar" key={i} x={10+11*i} y={49-h} width="7" height={h} rx="1" style={{animationDelay:(2.2+i*.16)+"s"}}/>)}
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
    <svg viewBox="0 0 340 160" role="img" aria-label="Sample workflows through Mark’s MV logo. A photo inquiry becomes a booking, emails become tasks, and five stores feed one sales report.">
      <path className="frame" d="M4 18V4h14M322 4h14v14M4 142v14h14M322 156h14v-14"/>
      <g key={scene.name} className="sequence" data-scene={scene.name}
        onAnimationIteration={event => {
          if(event.currentTarget === event.target) setIndex(i => (i+1)%scenes.length);
        }}>
        <Input scene={scene.name}/>
        <path className="wire" d="M198 63H242"/>
        <path className="travel" pathLength="100" d="M101 63H242"/>
        <Output scene={scene.name}/>
        <text x="58" y="137">{scene.input}</text>
        <text x="278" y="137">{scene.output}</text>
      </g>
      <g transform="translate(170 63)">
        <circle className="lens" r="33"/>
        <circle className="focusRing" r="39"/>
        <path className="monogram" d="M-19 12v-24l10 16L2-12v24M2-12l8 24 9-24"/>
      </g>
    </svg>
    <button className="flowPlayback" aria-label={paused ? "Resume workflow animation" : "Pause workflow animation"}
      onClick={()=>setPaused(!paused)}/>
  </figure>;
}

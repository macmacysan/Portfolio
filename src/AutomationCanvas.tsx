import { useEffect, useState } from "react";

const scenarios = [
  { id:"support", label:"AI customer support", source:"New support message", sourceApp:"Web form", agent:"Support agent", branch:"Order question?", yes:"Order lookup API", no:"Knowledge base", output:"Human-reviewed reply", outputApp:"Support inbox", input:"“My order hasn’t arrived. Can you check?”", transformed:"intent: order_status · order_id: missing", result:"Draft reply prepared · needs order number", history:["Message received","Intent classified","Missing detail detected"] },
  { id:"reports", label:"Business reporting", source:"Daily sales files", sourceApp:"5 branch sheets", agent:"Report processor", branch:"All branches reported?", yes:"Consolidate totals", no:"Request missing report", output:"Manager summary", outputApp:"Shared dashboard", input:"Branch sales · 4 of 5 submitted", transformed:"4 reports validated · 1 report pending", result:"Comparison held until branch 5 reports", history:["Files checked","4 records valid","1 exception flagged"] },
  { id:"integration", label:"App & API integration", source:"New customer record", sourceApp:"CRM webhook", agent:"Integration worker", branch:"Record complete?", yes:"Map fields → API", no:"Queue for review", output:"Synced customer", outputApp:"Business platform", input:"customer.created · id 8F31 · 6 fields", transformed:"name → contact_name · phone normalized", result:"API payload ready · duplicate check passed", history:["Webhook received","Fields mapped","Destination validated"] },
];
type Scenario = typeof scenarios[number];

export function AutomationCanvas() {
  const [active, setActive] = useState(0);
  const [stage, setStage] = useState(-1);
  const [running, setRunning] = useState(false);
  const scenario = scenarios[active];
  useEffect(() => {
    if (!running) return;
    const timer = window.setTimeout(() => {
      setStage(current => {
        if (current >= 4) { setRunning(false); return 4; }
        return current + 1;
      });
    }, 750);
    return () => clearTimeout(timer);
  }, [running, stage]);
  function choose(i:number) { setActive(i); setStage(-1); setRunning(false); }
  function execute() { setStage(0); setRunning(true); }
  const activeNode = (n:number) => stage >= n && stage < 4;

  return <section className="automationCanvas" aria-label="Interactive workflow simulation">
    <div className="canvasHeader"><div><span className="statusDot"/> WORKFLOW PREVIEW <span className="canvasSlash">/</span> SIMULATED</div><span>NO LIVE CONNECTIONS</span></div>
    <div className="canvasControls" role="group" aria-label="Choose an automation scenario">
      {scenarios.map((item,i)=><button key={item.id} aria-pressed={i===active} onClick={()=>choose(i)}>{String(i+1).padStart(2,"0")} <span>{item.label}</span></button>)}
      <button className="executeButton" onClick={execute} disabled={running}>{running ? "Executing…" : stage===4 ? "Run again" : "Run workflow"}<span aria-hidden="true">↗</span></button>
    </div>
    <div className="canvasStage" data-stage={stage}>
      <svg className="flowWires" viewBox="0 0 1000 370" preserveAspectRatio="none" aria-hidden="true">
        <path className="wireBase" d="M135 166 H310 C345 166 338 95 380 95 H585 C625 95 625 166 680 166 H866"/>
        <path className="wireBase" d="M585 95 C625 95 625 267 680 267 H790 C830 267 825 166 866 166"/>
        <path className="wireRun" pathLength="1" style={{strokeDashoffset:stage<0?1:Math.max(0,1-stage*.24)}} d={stage<2?"M135 166 H310 C345 166 338 95 380 95 H585":"M135 166 H310 C345 166 338 95 380 95 H585 C625 95 625 166 680 166 H866"}/>
      </svg>
      <div className={`flowNode inputNode ${activeNode(0)?"nodeActive":""} ${stage>=0?"nodeDone":""}`} style={{"--node-x":"7%","--node-y":"39%"} as React.CSSProperties}><small>TRIGGER / 01</small><strong>{scenario.source}</strong><span>{scenario.sourceApp}</span></div>
      <div className={`flowNode agentNode ${activeNode(1)?"nodeActive":""} ${stage>=1?"nodeDone":""}`} style={{"--node-x":"36%","--node-y":"15%"} as React.CSSProperties}><small>AI AGENT / 02</small><strong>{scenario.agent}</strong><span>Interpret · transform</span></div>
      <div className={`flowNode branchNode ${activeNode(2)?"nodeActive":""} ${stage>=2?"nodeDone":""}`} style={{"--node-x":"55%","--node-y":"56%"} as React.CSSProperties}><small>CONDITION / 03</small><strong>{scenario.branch}</strong><span>Yes ↗ &nbsp; No ↘</span></div>
      <div className={`flowNode apiNode ${activeNode(3)?"nodeActive":""} ${stage>=3?"nodeDone":""}`} style={{"--node-x":"72%","--node-y":"21%"} as React.CSSProperties}><small>ROUTE / 04</small><strong>{stage>=2?scenario.yes:"Process or hand off"}</strong><span>API · validation</span></div>
      <div className={`flowNode outputNode ${activeNode(4)?"nodeActive":""} ${stage>=4?"nodeDone":""}`} style={{"--node-x":"85%","--node-y":"39%"} as React.CSSProperties}><small>OUTCOME / 05</small><strong>{scenario.output}</strong><span>{scenario.outputApp}</span></div>
      <div className="canvasNote">A human reviews actions that need approval</div>
    </div>
    <div className="canvasInspector">
      <div className="sampleData"><small>INPUT SAMPLE</small><p>{scenario.input}</p><div className="transformLine"><span>TRANSFORM</span><b>→</b><p>{scenario.transformed}</p></div><div className="outputSample"><small>OUTPUT PREVIEW</small><p>{stage>=4?scenario.result:"Run workflow to inspect the result"}</p></div></div>
      <div className="executionHistory"><small>EXECUTION HISTORY</small><ol>{scenario.history.map((entry,i)=><li key={entry} className={stage>i?"historyDone":stage===i?"historyCurrent":""}><span>{String(i+1).padStart(2,"0")}</span>{entry}<i>{stage>i?"done":stage===i?"running":"queued"}</i></li>)}</ol><p role="status">{stage<0?"Idle · sample data only":running?"Executing simulated steps…":stage===4?"Complete · no external systems changed":"Paused · sample data only"}</p></div>
    </div>
  </section>;
}

import { useEffect, useRef, useState } from "react";
import "./scheduler.css";

export const live = import.meta.env.VITE_BOOKING_ENABLED === "true";
const localZone = Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC";
const dayKey = (d: Date) => [d.getFullYear(),d.getMonth()+1,d.getDate()].join("-");
const dayLabel = (d: Date) => d.toLocaleDateString("en", {weekday:"short",month:"long",day:"numeric"});
const zones = [...new Set([localZone,"UTC","Asia/Manila",...Intl.supportedValuesOf("timeZone")])];
const empty = {meetingPlatform:"",name:"",email:"",topic:"",interest:"",industry:"",website:"",tools:"",
  tasks:[] as string[],budget:"",timeline:"",company:"",workflow:""};
const options = {
  interest:["Cut down on manual work","Keep my apps in sync","Give my team a custom tool","Use AI for part of a task","Figure out where to start"],
  budget:["Under $500","$500–$1,499","$1,500–$4,999","$5,000 or more","Need an estimate"],
  timeline:["Within two weeks","Within a month","In one to three months","Flexible"],
};
const tasks = ["Copying data","Chasing replies","Scheduling calls","Setting up new clients","Checking for errors","Getting approvals","Compiling reports","Something else"];

function displayDate(instant:Date, zone:string) {
  const parts = new Intl.DateTimeFormat("en-US",{timeZone:zone,year:"numeric",month:"numeric",day:"numeric"}).formatToParts(instant);
  const part = (type:string) => Number(parts.find(p=>p.type===type)?.value);
  return new Date(part("year"),part("month")-1,part("day"),12);
}

function ZonePicker({zone,onChange}:{zone:string;onChange:(zone:string)=>void}) {
  const [query,search] = useState<string|null>(null);
  const [active,highlight] = useState(0);
  const open = query !== null;
  const label = (z:string)=>z.replaceAll("_"," ")+(z===localZone?" (local)":"");
  const normalize = (s:string)=>s.toLowerCase().replace(/[ _/+-]/g,"");
  const term = normalize(query ?? "");
  const matches = zones.filter(z=>normalize(label(z)).includes(term));
  const list = useRef<HTMLDivElement>(null);
  useEffect(()=>{
    if(open) list.current?.children[active]?.scrollIntoView({block:"nearest"});
  },[active,query,open]);
  function edit(value:string) { search(value); highlight(0); }
  function choose(z:string) { search(null); onChange(z); }
  return <div className="zonePicker">
    <label htmlFor="zone-search">Time zone</label>
    <div className="zoneSearch">
      <input id="zone-search" role="combobox" autoComplete="off" aria-autocomplete="list"
        aria-expanded={open} aria-controls={open?"zone-results":undefined}
        aria-activedescendant={open && matches.length?"zone-"+active:undefined}
        value={query ?? label(zone)} placeholder="Search city or region"
        onFocus={()=>edit("")} onClick={()=>{if(!open) edit("")}}
        onChange={e=>edit(e.target.value)} onBlur={()=>search(null)}
        onKeyDown={e=>{
          if(e.key==="Escape") search(null);
          if(e.key==="Enter" && open && matches.length) {
            e.preventDefault(); choose(matches[active]);
          }
          if(e.key==="ArrowDown" || e.key==="ArrowUp") {
            e.preventDefault();
            if(!open) edit("");
            else if(matches.length) highlight((active+(e.key==="ArrowDown"?1:-1)+matches.length)%matches.length);
          }
        }}/>
      {open && <div className="zoneMenu">
        <div role="listbox" id="zone-results" aria-label="Time zones" ref={list}>
          {matches.map((z,i)=><div role="option" key={z} id={"zone-"+i} aria-selected={active===i}
            onMouseDown={e=>e.preventDefault()} onClick={()=>choose(z)}>{label(z)}</div>)}
        </div>
        {!matches.length && <div role="status">No match. Try another city.</div>}
      </div>}
    </div>
  </div>
}

function sampleSlots() {
  const now = new Date();
  const slots: Date[] = [];
  for (let i=1; i<=60; i++) {
    for (const hour of [10,13,16]) {
      const d = new Date(now.getFullYear(),now.getMonth(),now.getDate()+i,hour);
      if (d.getDay() !== 0 && d.getDay() !== 6) slots.push(d);
    }
  }
  return slots;
}

async function request(payload: object,zone:string) {
  const response = await fetch("/api/booking", {
    method:"POST", mode:"same-origin", redirect:"error", cache:"no-store",
    headers:{"Content-Type":"application/json"},
    body:JSON.stringify({...payload,timeZone:zone}),
    signal:AbortSignal.timeout(15000),
  });
  if (response.status === 409) return {conflict:true};
  if (!response.ok) throw Error();
  return response.json();
}

export function Scheduler({estimate}: {estimate:string}) {
  const [zone,setZone] = useState(localZone);
  const [step,setStep] = useState(1);
  const [slots,setSlots] = useState<{instant:Date;day:Date}[]>([]);
  const timeLabel = (d:Date) => d.toLocaleTimeString("en",{timeZone:zone,hour:"numeric",minute:"2-digit",timeZoneName:"shortOffset"});
  const [direction,setDirection] = useState("next");
  const [month,setMonth] = useState(0);
  const [date,setDate] = useState("");
  const [choice,setChoice] = useState<Date>();
  const [status,setStatus] = useState<"loading"|"ready"|"error"|"sending"|"failed"|"done">("loading");
  const [note,setNote] = useState("");
  const [revision,refresh] = useState(0);
  const [details,setDetails] = useState(empty);
  const key = useRef("");
  const heading = useRef<HTMLHeadingElement>(null);
  const busy = status === "sending";
  useEffect(()=>{
    let current = true;
    setStatus("loading");
    async function load() {
      try {
        const data: Date[] = live
          ? (await request({action:"availability"},zone)).slots.map((value:string)=>new Date(value))
          : sampleSlots();
        if (!current) return;
        const available = data.filter(d=>d.getTime()>Date.now()).sort((a,b)=>+a-+b);
        setSlots(available.map(instant=>({instant,day:displayDate(instant,zone)})));
        const first = displayDate(available[0] ?? new Date(),zone);
        setMonth(first.getFullYear()*12+first.getMonth());
        setDate(dayKey(first));
        setStatus("ready");
      } catch { if (current) setStatus("error"); }
    }
    load();
    return ()=>{current=false};
  },[revision,zone]);

  const first = new Date(Math.floor(month/12),month%12,1);
  const days = new Date(first.getFullYear(),first.getMonth()+1,0).getDate();
  const times = slots.filter(({day})=>dayKey(day)===date).map(s=>s.instant);
  const availableDays = new Set(slots.map(s=>dayKey(s.day)));
  const months = Array.from(new Set(slots.map(({day:d})=>d.getFullYear()*12+d.getMonth())));
  function changeMonth(next:number) {
    setDirection(next>month?"next":"previous");
    setMonth(next);
    setDate(dayKey(slots.find(({day:d})=>d.getFullYear()*12+d.getMonth()===next)!.day));
  }
  function focusStep() {
    requestAnimationFrame(()=>{
      heading.current?.focus({preventScroll:true});
      heading.current?.closest(".scheduler")?.scrollIntoView({block:"start"});
    });
  }
  function select(d?:Date) {
    setChoice(d);
    setStep(1);
    setNote("");
    setStatus("ready");
    key.current = "";
    focusStep();
  }
  async function submit(event:React.FormEvent) {
    event.preventDefault();
    if (!choice || busy) return;
    if (step<3) { setStep(step+1); focusStep(); return; }
    if (!live) { focusStep(); setStatus("done"); return; }
    setStatus("sending");
    try {
      key.current ||= crypto.randomUUID();
      const result = await request({action:"book",start:choice.toISOString(),...details,estimate,requestId:key.current},zone);
      if (result.conflict) {
        select();
        setNote("That time is no longer available. Pick another time.");
        refresh(n=>n+1);
        return;
      }
      if (result.confirmed !== true) throw Error();
      setStatus("done");
    } catch { setStatus("failed"); }
  }
  function dropdown(field:keyof typeof options,label:string) {
    return <label>{label}
      <select value={details[field]} required={field==="interest"} disabled={busy}
        onChange={e=>setDetails({...details,[field]:e.target.value})}>
        <option value="">{field==="interest"?"Choose a goal":"Optional"}</option>
        {options[field].map(value=><option key={value}>{value}</option>)}
      </select>
    </label>;
  }
  return <div className="scheduler">
    <div className="sessionTitle">
      <h3 ref={heading} tabIndex={-1}>Free discovery call</h3>
      <span>30 min</span>
    </div>
    {!live && <p className="demoNote">Preview only · No appointments or emails are sent.</p>}
    {!choice && <ZonePicker zone={zone} onChange={z=>{setZone(z);setNote("")}}/>}
    <div role="status" data-state={status}>{note}
      {status==="loading" && "Checking availability…"}
      {status==="error" && "Availability couldn’t be loaded."}
      {status==="failed" && "Booking couldn’t be confirmed. Check your email before retrying."}
      {status==="done" && (live ? "Your "+details.meetingPlatform+" call is confirmed." : "Preview complete. No appointment was booked.")}
    </div>
    {status==="error" ? <button onClick={()=>refresh(n=>n+1)}>Retry</button> :
      status==="loading" ? null : choice ? <>
        <p className="chosen">{dayLabel(displayDate(choice,zone))} · {timeLabel(choice)} · {zone.replaceAll("_"," ")}</p>
        {status==="done" ? <button onClick={()=>{select();setDetails(empty);refresh(n=>n+1)}}>Back to calendar</button> :
          <form key={step} className={step===2?"projectExtras":undefined} onSubmit={submit}>
            <div className="wide bookingProgress" aria-live="polite">
              <strong>{["Your workflow","Business context (optional)","Your contact details"][step-1]}</strong>
              <span>Step {step} of 3</span>
            </div>
            {step===1 ? <>
              {dropdown("interest","What would you like to change? *")}
              <fieldset className="wide"><legend>Which steps slow you down? (optional)</legend>
                {tasks.map(task=><label key={task}><input type="checkbox" checked={details.tasks.includes(task)}
                  onChange={e=>setDetails({...details,tasks:e.target.checked?[...details.tasks,task]:details.tasks.filter(t=>t!==task)})}/>{task}</label>)}
              </fieldset>
              <label className="wide">How does it work today? (optional)
                <textarea rows={3} maxLength={800} placeholder="We get 20 leads a week by email. I copy each one into Sheets and assign a rep." value={details.workflow} onChange={e=>setDetails({...details,workflow:e.target.value})}/>
              </label>
              <button type="button" onClick={()=>select()}>Change time</button>
              <button className="primary">Continue →</button>
            </> : step===2 ? <>
              <label>Business name<input autoComplete="organization" maxLength={120} value={details.company} onChange={e=>setDetails({...details,company:e.target.value})}/></label>
              <label>Industry<input placeholder="e.g. Retail" maxLength={100} value={details.industry} onChange={e=>setDetails({...details,industry:e.target.value})}/></label>
              <label>Apps in this workflow<input placeholder="e.g. Gmail" maxLength={250} value={details.tools} onChange={e=>setDetails({...details,tools:e.target.value})}/></label>
              <label>Website or public profile<input type="url" pattern="https?://.+" placeholder="https://" maxLength={400} value={details.website} onChange={e=>setDetails({...details,website:e.target.value})}/></label>
              {dropdown("timeline","When do you need it?")}
              {dropdown("budget","Budget (USD)")}
              <button type="button" onClick={()=>{setStep(1);focusStep()}}>← Back</button>
              <button className="primary">{details.industry || details.tools || details.website || details.timeline || details.budget || details.company ? "Continue" : "Skip"} →</button>
            </> : <>
              <label>Your name *<input autoComplete="name" required maxLength={100} disabled={busy} value={details.name} onChange={e=>setDetails({...details,name:e.target.value})}/></label>
              <label>Your email *<input autoComplete="email" type="email" required maxLength={254} disabled={busy} value={details.email} onChange={e=>setDetails({...details,email:e.target.value})}/></label>
              <fieldset className="wide callPlatform">
                <legend>Where should we meet? *</legend>
                {["Zoom","Google Meet"].map(platform=>
                  <label key={platform}><input type="radio" name="meetingPlatform" value={platform}
                    required disabled={busy} checked={details.meetingPlatform===platform}
                    onChange={()=>setDetails({...details,meetingPlatform:platform})}/>{platform}</label>)}
              </fieldset>
              <label>What would a good result look like?<textarea rows={2} maxLength={1200} disabled={busy} value={details.topic} onChange={e=>setDetails({...details,topic:e.target.value})}/></label>
              {estimate && <p>{estimate}</p>}
              <button type="button" disabled={busy} onClick={()=>{setStep(step-1);focusStep()}}>← Back</button>
              <button className="primary" disabled={busy}>{busy?"Booking…":live?"Confirm booking":"Preview booking"}</button>
            </>}
          </form>}
      </> : slots.length===0 ? <p>No times available. Please check back later.</p> : <>
        <div className="calendarTop">
          <button aria-label="Previous month" disabled={month===months[0]} onClick={()=>changeMonth(months[months.indexOf(month)-1])}>‹</button>
          <strong aria-live="polite">{first.toLocaleDateString("en",{month:"long",year:"numeric"})}</strong>
          <button aria-label="Next month" disabled={month===months.at(-1)} onClick={()=>changeMonth(months[months.indexOf(month)+1])}>›</button>
        </div>
        <div key={month} className="monthDays" data-direction={direction}>
          {["Su","Mo","Tu","We","Th","Fr","Sa"].map(d=><span key={d}>{d}</span>)}
          {Array.from({length:days},(_,i)=>{
            const d=new Date(first.getFullYear(),first.getMonth(),i+1);
            return <button key={i} style={i===0?{gridColumnStart:first.getDay()+1}:undefined}
              disabled={!availableDays.has(dayKey(d))} aria-label={dayLabel(d)} aria-pressed={date===dayKey(d)}
              onClick={()=>setDate(dayKey(d))}>{i+1}</button>
          })}
        </div>
        <div className="slotList" aria-live="polite">
          {times[0] && <strong>{dayLabel(displayDate(times[0],zone))}</strong>}
          {times.map((t,i)=><button key={+t} style={{animationDelay:Math.min(i,4)*35+"ms"}} onClick={()=>select(t)}>{timeLabel(t)}</button>)}
        </div>
      </>}
  </div>
}

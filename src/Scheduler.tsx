import { useEffect, useRef, useState } from "react";
import { Key } from "./HeroScene";
import { profile } from "./content";
import "./scheduler.css";

// Live bookings go through /api/booking. Otherwise the visitor suggests a time and sends it as an email.
export const live = import.meta.env.VITE_BOOKING_ENABLED === "true";
const localZone = Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC";
const dayKey = (d: Date) => [d.getFullYear(),d.getMonth()+1,d.getDate()].join("-");
const chevron = (path:string) => <svg viewBox="0 0 24 24" aria-hidden="true"><path d={path}/></svg>;
const dayLabel = (d: Date, month:"long"|"short"="long") => d.toLocaleDateString("en", {weekday:"short",month,day:"numeric"});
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

/** Weekday working hours in the visitor's zone. They are suggestions, not Mark's real availability. */
function suggestedSlots(zone:string) {
  const today = displayDate(new Date(),zone);
  const slots: Date[] = [];
  for (let i=1; i<=60; i++) {
    const day = new Date(today.getFullYear(),today.getMonth(),today.getDate()+i);
    if (day.getDay()===0 || day.getDay()===6) continue;
    for (const hour of [9,10,11,13,14,15,16]) {
      const utc = Date.UTC(day.getFullYear(),day.getMonth(),day.getDate(),hour);
      const shown = Date.parse(new Date(utc).toLocaleString("en-US",{timeZone:zone})+" UTC");
      slots.push(new Date(2*utc-shown));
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
  const [slots,setSlots] = useState<{instant:Date;day:Date}[]>([]);
  const timeLabel = (d:Date,offset?:"shortOffset") => d.toLocaleTimeString("en",{timeZone:zone,hour:"numeric",minute:"2-digit",timeZoneName:offset});
  const [direction,setDirection] = useState("next");
  const [month,setMonth] = useState(0);
  const [date,setDate] = useState("");
  const [choice,setChoice] = useState<Date>();
  const [status,setStatus] = useState<"loading"|"ready"|"error"|"sending"|"failed"|"done">("loading");
  const [note,setNote] = useState("");
  const [copied,setCopied] = useState(false);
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
          : suggestedSlots(zone);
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
  function focusCalendar() {
    requestAnimationFrame(()=>{
      heading.current?.focus({preventScroll:true});
      heading.current?.closest(".scheduler")?.scrollIntoView({block:"start"});
    });
  }
  function select(d?:Date) {
    setChoice(d);
    setNote("");
    setStatus("ready");
    key.current = "";
    focusCalendar();
  }
  async function submit(event:React.FormEvent) {
    event.preventDefault();
    if (!choice || busy) return;
    if (!live) { setCopied(false); setStatus("done"); focusCalendar(); location.href = mail; return; }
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
  const when = (d:Date,timeZone:string) => d.toLocaleString("en",{timeZone,weekday:"long",month:"long",day:"numeric",year:"numeric",hour:"numeric",minute:"2-digit"});
  const message = choice && !live ? [
    "Hi, I'd like to request a free 30-minute discovery call.","",
    "Time: "+when(choice,zone)+" ("+zone.replaceAll("_"," ")+")",
    "Philippine time: "+when(choice,"Asia/Manila"),
    "Meet on: "+details.meetingPlatform,
    "Goal: "+details.interest,
    ...(details.topic.trim() ? ["","A good result would look like:",details.topic.trim()] : []),
    "",details.name.trim(),
  ].join("\n") : "";
  const mail = "mailto:"+profile?.email+"?subject="+encodeURIComponent("Discovery call request")+"&body="+encodeURIComponent(message.replaceAll("\n","\r\n"));
  async function copy() {
    try { await navigator.clipboard.writeText(message); setCopied(true); } catch { setCopied(false); }
  }
  function dropdown(field:keyof typeof options,label:string) {
    return <label className={field==="interest"?"wide":undefined}>{label}
      <select value={details[field]} required={field==="interest"} disabled={busy}
        onChange={e=>setDetails({...details,[field]:e.target.value})}>
        <option value="">{field==="interest"?"Choose a goal":"Optional"}</option>
        {options[field].map(value=><option key={value}>{value}</option>)}
      </select>
    </label>;
  }
  const picking = !choice && status==="ready" && slots.length>0;
  return <div className="scheduler">
    <Key cap="white" icon="the bookings" className="schedulerKey"/>
    <div className="booking" data-step={choice ? status==="done" ? "done" : "details" : "day"}>
      <div className="session">
        <h3 ref={heading} tabIndex={-1}>Free discovery call</h3>
        <p>30 minutes on Zoom or Google Meet.{!live && " Suggest a time and I’ll confirm it by email."}</p>
      </div>
      <div role="status" data-state={status}>{note}
        {status==="loading" && "Checking availability…"}
        {status==="error" && "Availability couldn’t be loaded."}
        {status==="failed" && "Booking couldn’t be confirmed. Check your email before retrying."}
        {status==="done" && (live ? "Your "+details.meetingPlatform+" call is confirmed." : "One more step: send the email.")}
        {status==="ready" && !choice && !slots.length && "No times available. Please check back later."}
      </div>
      {status==="error" && <button className="tile retry" onClick={()=>refresh(n=>n+1)}>Retry</button>}
      {picking && <>
        <div className="monthTitle">
          <strong aria-live="polite"><span>{first.toLocaleDateString("en",{month:"long"})}</span> <span>{first.getFullYear()}</span></strong>
          <div>
            <button className="tile" aria-label="Previous month" disabled={month===months[0]} onClick={()=>changeMonth(months[months.indexOf(month)-1])}>{chevron("m15 5-7 7 7 7")}</button>
            <button className="tile" aria-label="Next month" disabled={month===months.at(-1)} onClick={()=>changeMonth(months[months.indexOf(month)+1])}>{chevron("m9 5 7 7-7 7")}</button>
          </div>
        </div>
        <div key={month} className="monthDays" data-direction={direction}>
          {["Sun","Mon","Tue","Wed","Thu","Fri","Sat"].map(d=><span key={d}>{d}</span>)}
          {Array.from({length:days},(_,i)=>{
            const d=new Date(first.getFullYear(),first.getMonth(),i+1), chosen=date===dayKey(d);
            return <button className="tile" key={i} style={i===0?{gridColumnStart:first.getDay()+1}:undefined}
              disabled={!availableDays.has(dayKey(d))} aria-label={dayLabel(d)} aria-pressed={chosen}
              onClick={()=>setDate(dayKey(d))}>{chosen ? <Key cap="lime" text={String(i+1)}/> : i+1}</button>
          })}
        </div>
        <div className="slotList" aria-live="polite">
          {times[0] && <strong>{dayLabel(displayDate(times[0],zone),"short")}</strong>}
          <div>{times.map(t=><button className="tile" key={+t} onClick={()=>select(t)}>{timeLabel(t)}</button>)}</div>
        </div>
      </>}
      {!choice && <ZonePicker zone={zone} onChange={z=>{setZone(z);setNote("")}}/>}
      {choice && <>
        <div className="chosen">
          {status==="done" ? <Key key="done" cap="dark" icon={live ? "done" : "mail"}/> :
            <Key key="date" cap="lime" text={String(displayDate(choice,zone).getDate())}/>}
          <p><strong><span>{displayDate(choice,zone).toLocaleDateString("en",{weekday:"long"})}</span> <span>{timeLabel(choice)}</span></strong>
            {displayDate(choice,zone).toLocaleDateString("en",{month:"long",day:"numeric",year:"numeric"})}<br/>{zone.replaceAll("_"," ")}</p>
          {status!=="done" && <button className="textButton" type="button" disabled={busy} onClick={()=>select()}>Change time</button>}
        </div>
        {status==="done" ? <div className="after">
          {!live && <>
            <p>Your request is written in a new email. Press send there, and I’ll reply to confirm the time. Nothing is booked until then.</p>
            <p>Didn’t open? Copy the request and send it to <a href={"mailto:"+profile?.email}>{profile?.email}</a>.</p>
            <pre>{message}</pre>
          </>}
          <div>
            {!live && <><a className="primary" href={mail}>Open the email again ↗</a>
              <button className="tile" onClick={copy}><span aria-live="polite">{copied ? "Copied" : "Copy request"}</span></button></>}
            <button className="textButton" onClick={()=>{select();setDetails(empty);refresh(n=>n+1)}}>Back to calendar</button>
          </div>
        </div> :
          <form onSubmit={submit}>
            {dropdown("interest","What would you like to change? *")}
              <label className={live?undefined:"wide"}>Your name *<input autoComplete="name" required maxLength={100} disabled={busy} value={details.name} onChange={e=>setDetails({...details,name:e.target.value})}/></label>
              {live && <label>Your email *<input autoComplete="email" type="email" required maxLength={254} disabled={busy} value={details.email} onChange={e=>setDetails({...details,email:e.target.value})}/></label>}
              <fieldset className="wide keyChoices">
                <legend>Where should we meet? *</legend>
                {["Zoom","Google Meet"].map(platform=>
                  <label className="tile" key={platform}><input type="radio" name="meetingPlatform" value={platform}
                    required disabled={busy} checked={details.meetingPlatform===platform}
                    onChange={()=>setDetails({...details,meetingPlatform:platform})}/>{platform}</label>)}
              </fieldset>
              <label className="wide">What would a good result look like?<textarea rows={2} maxLength={live?1200:500} disabled={busy} value={details.topic} onChange={e=>setDetails({...details,topic:e.target.value})}/></label>
              {estimate && <p>{estimate}</p>}
            {live && <details className="wide moreDetails"><summary>More project details (optional)</summary>
              <fieldset disabled={busy}>
              <fieldset className="wide keyChoices"><legend>Which steps slow you down? (optional)</legend>
                {tasks.map(task=><label className="tile" key={task}><input type="checkbox" checked={details.tasks.includes(task)}
                  onChange={e=>setDetails({...details,tasks:e.target.checked?[...details.tasks,task]:details.tasks.filter(t=>t!==task)})}/>{task}</label>)}
              </fieldset>
              <label className="wide">How does it work today? (optional)
                <textarea rows={3} maxLength={800} placeholder="We get 20 leads a week by email. I copy each one into Sheets and assign a rep." value={details.workflow} onChange={e=>setDetails({...details,workflow:e.target.value})}/>
              </label>
              <label>Business name<input autoComplete="organization" maxLength={120} value={details.company} onChange={e=>setDetails({...details,company:e.target.value})}/></label>
              <label>Industry<input placeholder="e.g. Retail" maxLength={100} value={details.industry} onChange={e=>setDetails({...details,industry:e.target.value})}/></label>
              <label>Apps in this workflow<input placeholder="e.g. Gmail" maxLength={250} value={details.tools} onChange={e=>setDetails({...details,tools:e.target.value})}/></label>
              <label>Website or public profile<input type="url" pattern="https?://.+" placeholder="https://" maxLength={400} value={details.website} onChange={e=>setDetails({...details,website:e.target.value})}/></label>
              {dropdown("timeline","When do you need it?")}
              {dropdown("budget","Budget (USD)")}
              </fieldset>
            </details>}
            <button className="primary" disabled={busy}>{busy?"Booking…":live?"Confirm booking":"Request this time ↗"}</button>
          </form>}
      </>}
    </div>
  </div>
}

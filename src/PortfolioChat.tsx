import { useEffect, useRef, useState } from "react";
import { site, visible } from "./content";

type Exchange = { id: number; question: string; answer: string };
const topics = site.lists.assistant;
const intents = [
  [/cost|price|budget|quote|rates?|fees?/i, /cost/i],
  [/discovery|meet|call|consult/i, /call/i],
  [/training|support|handover|delivery|maintain/i, /delivery/i],
  [/tools?|apps?|software|integration|connect|api|zapier|make\.com|n8n/i, /tools/i],
  [/automat|services|help/i, /automate/i],
] as const;

// Local, deterministic replies. No chat text leaves the browser.
function reply(question: string) {
  const exact = topics.find(t=>t.heading === question);
  if (exact) return exact.text;
  if (visible("services")) {
    const service = site.lists.services.find(item => {
      const heading = item.heading ?? "";
      return (/lead/i.test(heading) && /leads?|inquir|crm|email|sales team/i.test(question)) ||
        (/book|forth/i.test(heading) && /appointment|schedule|book|calendar|reminder/i.test(question)) ||
        (/report/i.test(heading) && /report|dashboard|store|retail/i.test(question));
    });
    if (service) return service.text.replace(/^I /, "Mark ");
  }
  const match = intents.find(([pattern])=>pattern.test(question));
  const topic = match && topics.find(t=>match[1].test(t.heading ?? ""));
  return topic?.text ?? "I only know a few portfolio topics. Try a suggested question or contact Mark for a specific answer.";
}

function ChatReply({answer}:{answer:string}) {
  const [ready,setReady] = useState(()=>window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  const message = useRef<HTMLParagraphElement>(null);
  useEffect(()=>{
    if (!ready) {
      const timer = window.setTimeout(()=>setReady(true), 480);
      return ()=>window.clearTimeout(timer);
    }
    const el = message.current;
    if (el?.parentElement?.matches(":last-child") && el.closest("dialog[open]"))
      el.scrollIntoView({block:"nearest"});
  },[ready]);
  return ready ? <p ref={message} className="chatAnswer">{answer}</p> :
    <span className="chatTyping" aria-hidden="true"><i/><i/><i/></span>;
}

export function PortfolioChat({ hasHero }: { hasHero: boolean }) {
  const [heroVisible, setHeroVisible] = useState(hasHero);
  useEffect(() => {
    const hero = document.getElementById("hero");
    if (!hero || !("IntersectionObserver" in window)) {
      setHeroVisible(false);
      return;
    }
    const observer = new IntersectionObserver(([entry]) => setHeroVisible(entry.isIntersecting));
    observer.observe(hero);
    return () => observer.disconnect();
  }, [hasHero]);

  const nextId = useRef(0);
  const panel = useRef<HTMLDialogElement>(null);
  const log = useRef<HTMLDivElement>(null);
  const [history,setHistory] = useState<Exchange[]>([]);
  function ask(question: string) {
    if (!question.trim()) return;
    const exchange = {id:nextId.current++,question,answer:reply(question)};
    setHistory(previous=>[...previous.slice(-19), exchange]);
    requestAnimationFrame(()=>{
      if (log.current) log.current.scrollTop = log.current.scrollHeight;
    });
  }
  function contact() {
    panel.current?.close();
    requestAnimationFrame(()=>{
      document.getElementById("contact")?.scrollIntoView();
      document.querySelector<HTMLInputElement>("#contact h3")?.focus({preventScroll:true});
    });
  }
  return <>
    <button hidden={heroVisible} className="chatLaunch" aria-haspopup="dialog" aria-label="Open portfolio chat"
      onClick={()=>panel.current?.showModal()}>
      <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
        <path strokeLinejoin="round" d="M6 4h12a3 3 0 0 1 3 3v8a3 3 0 0 1-3 3h-7l-6 4v-4a3 3 0 0 1-2-3V7a3 3 0 0 1 3-3Z"/>
        <path d="M7 9h10M7 13h6"/>
      </svg>
    </button>
    <dialog ref={panel} aria-labelledby="chatTitle" className="chatPanel">
      <div className="chatHead">
        <strong id="chatTitle">Portfolio assistant</strong>
        <button aria-label="Close chat" onClick={()=>panel.current?.close()}>×</button>
      </div>
      <p>Preset replies in this browser. Messages stay here and aren’t sent to Mark.</p>
      <div className="chatLog" ref={log} role="log" aria-label="Conversation" tabIndex={0}>
        {topics.map(t=>t.heading && <button key={t.heading} onClick={()=>ask(t.heading!)}>{t.heading}</button>)}
        {history.map(({id,question,answer})=><div key={id}><p className="asked">{question}</p><ChatReply answer={answer}/></div>)}
      </div>
      <form onSubmit={e=>{
        e.preventDefault();
        const input = e.currentTarget.elements.namedItem("question") as HTMLInputElement;
        ask(input.value.trim());
        input.value="";
        input.focus();
      }}>
        <input name="question" aria-label="Question" maxLength={450} required placeholder="Ask about a task…" />
        <button className="secondary">Ask</button>
      </form>
      <div className="chatLinks">

        <a href="#contact" onClick={contact}>Contact me ↗</a>
      </div>
    </dialog>
  </>;
}

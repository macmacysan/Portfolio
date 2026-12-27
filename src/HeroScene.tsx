import { useEffect, useRef, useState } from "react";

// Each legend sits on the rendered key's top face; the matrices match the renders' orthographic angles.
const caps = {
  lime: { width: 447, height: 472, x: 42.9, y: 38.2, matrix: ".952,-.263,.134,.819" },
  white: { width: 462, height: 486, x: 61.9, y: 38.2, matrix: ".919,.359,-.195,.771" },
  dark: { width: 468, height: 493, x: 41, y: 39.6, matrix: ".9,-.391,.224,.795" },
};
const icons = {
  route: "M9 12h3q2 0 2-2V8q0-2 2-2h1M12 12q2 0 2 2v2q0 2 2 2h1M9 12a3 3 0 1 1-6 0 3 3 0 1 1 6 0M22 6a2.5 2.5 0 1 1-5 0 2.5 2.5 0 1 1 5 0M22 18a2.5 2.5 0 1 1-5 0 2.5 2.5 0 1 1 5 0",
  mail: "M3 5h18v14H3zM3.5 6l8.5 7 8.5-7",
  done: "M4 13l5 5L20 6",
  "Custom business systems": "M3 4h18v16H3zM3 9h18M9 9v11M13 13h4M13 16h4",
  "System integrations": "M10 14a4 4 0 0 0 6 0l3-3a4 4 0 0 0-6-6l-1 1M14 10a4 4 0 0 0-6 0l-3 3a4 4 0 0 0 6 6l1-1",
  "AI agents and automation": "M13 2 5 13h6l-1 9 9-12h-6z",
  "Business systems": "M4 20h16M7 16v-4M12 16V5M17 16V9",
  "Mobile applications": "M8 2.5h8q1.5 0 1.5 1.5v16q0 1.5-1.5 1.5H8q-1.5 0-1.5-1.5V4q0-1.5 1.5-1.5M10.5 18h3",
  "the follow-ups": "M10 5 4 11l6 6M4 11h10q6 0 6 8",
  "the bookings": "M4 6h16v14H4zM4 11h16M8 3v5M16 3v5M9 15.5l2 2 4-4",
  "the reports": "M4 20h16M7 16v-4M12 16V5M17 16V9",
  "the paperwork": "M6 3h8l4 4v14H6zM14 3v4h4M9 12h6M9 16h6",
  "the busywork": "M4 11q1-6 8-6 4 0 7 3M19 3v5h-5M20 13q-1 6-8 6-4 0-7-3M5 21v-5h5",
};

export function Key({ cap, icon = "", text, className = "" }: { cap: keyof typeof caps; icon?: string; text?: string; className?: string }) {
  const { width, height, x, y, matrix } = caps[cap];
  const path = icons[icon as keyof typeof icons] ?? icons.route;
  return <span className={"key " + cap + " " + className} aria-hidden="true">
    <img src={"/images/hero/key-" + cap + ".webp"} width={width} height={height} alt=""/>
    <svg viewBox="0 0 24 24" style={{ left: x + "%", top: y + "%", transform: `translate(-50%,-50%) matrix(${matrix},0,0)` }}>
      {text ? <text x="12" y="12.5" textAnchor="middle" dominantBaseline="central">{text}</text> : <path d={path} pathLength="1"/>}
    </svg>
  </span>;
}

/** Advances through the headline endings while the hero is on screen and playback is allowed. */
export function useEndings(count: number) {
  const hero = useRef<HTMLElement>(null);
  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState(() => !matchMedia("(prefers-reduced-motion: reduce)").matches);
  const [onScreen, setOnScreen] = useState(true);

  useEffect(() => {
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setPlaying(!motion.matches);
    motion.addEventListener("change", update);
    const observer = new IntersectionObserver(([entry]) => setOnScreen(entry.isIntersecting));
    if (hero.current) observer.observe(hero.current);
    return () => { motion.removeEventListener("change", update); observer.disconnect(); };
  }, []);

  useEffect(() => {
    if (!playing || !onScreen || count < 2) return;
    const timer = setInterval(() => { if (!document.hidden) setIndex(i => (i + 1) % count); }, 2800);
    return () => clearInterval(timer);
  }, [playing, onScreen, count]);

  return { hero, index, playing, toggle: () => setPlaying(p => !p) };
}

export function HeroFigure({ name, index }: { name: string; index: number }) {
  return <div className="heroFigure">
    <img className="heroSlab" src="/images/hero/key-slab.webp" width="1000" height="1044" alt=""/>
    <img className="heroPerson" src="/images/hero/mark-portrait.webp" width="860" height="880" fetchPriority="high" alt={name}/>
    <Key cap="white" icon="mail"/>
    <Key key={index} cap="dark" icon="done"/>
  </div>;
}

export function PauseToggle({ playing, label, onClick }: { playing: boolean; label: string; onClick: () => void }) {
  return <button className="pauseToggle" type="button" aria-label={(playing ? "Pause " : "Play ") + label} onClick={onClick}>
    <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true">
      <path fill="currentColor" d={playing ? "M3 2h3v12H3zM10 2h3v12h-3z" : "M4 2v12l10-6z"}/>
    </svg>
  </button>;
}

/** Section titles take the hero's voice: two tight lines, the second one stepped in. */
export function Heading({ children: text, as: Tag = "h2" }: { children: string; as?: "h1" | "h2" }) {
  const words = text.split(" ");
  let cut = words.length;
  if (words.length > 2) {
    const uneven = (i: number) => Math.abs(words.slice(0, i).join(" ").length - words.slice(i).join(" ").length);
    cut = words.map((_, i) => i).slice(1).reduce((best, i) => uneven(i) < uneven(best) ? i : best);
  }
  return <Tag className="statement">
    <span>{words.slice(0, cut).join(" ")}</span>{cut < words.length && <> <span>{words.slice(cut).join(" ")}</span></>}
  </Tag>;
}

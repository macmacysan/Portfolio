import { useEffect, useRef } from "react";

const routes = ["M62 110H125Q137 110 137 98V70Q137 58 149 58H212",
  "M212 58H275Q287 58 287 70V98Q287 110 299 110H362"];

export function KeyFlow() {
  const flow = useRef<SVGSVGElement>(null);
  useEffect(() => {
    if (!flow.current || !("IntersectionObserver" in window)) return;
    const observer = new IntersectionObserver(([entry]) => {
      entry.target.classList.toggle("running", entry.isIntersecting);
    });
    observer.observe(flow.current);
    return () => observer.disconnect();
  }, []);
  return <svg className="keyFlow" ref={flow} viewBox="0 0 424 180" role="img"
    aria-label="An email arrives, triggers an automation and completes successfully">
    {routes.map((d,i) => <g key={d} fill="none" stroke="var(--accent)" strokeWidth="2">
      <path d={d}/>
      <path className={i ? "pulse second" : "pulse"} d={d} pathLength="100"
        stroke="#fff" strokeWidth="6" strokeDasharray="1 110" strokeLinecap="round"/>
    </g>)}
    {["mail","branch","done"].map((name,i) =>
      <g key={name} transform={["translate(62 106) rotate(-10)","translate(212 54) rotate(6)","translate(362 106) rotate(11)"][i]}>
        <g className={"cap "+name}>
          <rect x="-44" y="-33" width="88" height="84" rx="19" fill="var(--edge)"/>
          <rect x="-44" y="-43" width="88" height="84" rx="19" fill="currentColor" stroke="white" strokeOpacity=".35"/>
          <rect x="-37" y="-37" width="74" height="71" rx="15" fill="none" stroke="var(--edge)" strokeOpacity=".48"/>
          <g fill="none" stroke="#191919" strokeWidth="4" strokeLinejoin="round" strokeLinecap="round">
            {i===0 && <><rect x="-21" y="-16" width="42" height="30" rx="5"/><path d="M-19-12 0 2 19-12"/></>}
            {i===1 && <><path d="M-12 0H0Q5 0 5-6V-10Q5-15 11-15M0 0Q5 0 5 6V9Q5 14 11 14"/>
              <circle cx="-18" r="6"/><circle cx="17" cy="-15" r="6"/><circle cx="17" cy="14" r="6"/></>}
            {i===2 && <><path d="M-18 0 -6 12 19-15" stroke="#d0ff26" strokeOpacity=".36" strokeWidth="7"/>
              <path className="tick" d="M-18 0 -6 12 19-15" stroke="#d0ff26" strokeWidth="7" pathLength="1"/></>}
          </g>
        </g>
      </g>)}
  </svg>
}

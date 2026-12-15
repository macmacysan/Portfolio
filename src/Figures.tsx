import { useState } from "react";
import styles from "./Figure.module.css";
const tau = Math.PI * 2;
function filament(t: number, v: number) {
  const r =
    103 +
    15 * Math.cos(3 * t) +
    (48 + 13 * Math.sin(2 * t)) * Math.cos(v + 2 * t);
  const x = r * Math.cos(t),
    y = r * Math.sin(t),
    z = 47 * Math.sin(v + 2 * t) + 30 * Math.sin(2 * t);
  return [210 + x * 0.93 - y * 0.27, 178 + x * 0.24 + y * 0.57 - z * 0.98]
    .map((n) => n.toFixed(2))
    .join(",");
}
const threads = Array.from({ length: 96 }, (_, i) =>
  Array.from({ length: 181 }, (_, j) =>
    filament((tau * j) / 180, (tau * i) / 96),
  ).join(" "),
);
export function SignalFigure() {
  const [phase, setPhase] = useState(0);
  return (
    <figure className={styles.instrument}>
      <figcaption>
        <span>
          <i /> SIGNAL FIELD
        </span>
        <span>FIG. 001</span>
      </figcaption>
      <svg
        viewBox="0 0 420 350"
        role="img"
        aria-label="Violet filaments forming a twisted signal loop"
      >
        <g transform={`rotate(${phase * 18} 210 178)`}>
          {threads.map((points, i) => (
            <polyline
              key={i}
              points={points}
              fill="none"
              stroke={i < 48 ? "#c3aaff" : "#8c67f3"}
              strokeWidth=".76"
            />
          ))}
        </g>
      </svg>
      <div className={styles.controls}>
        <span>PHASE / 0{phase + 1}</span>
        <button
          onClick={() => setPhase((phase + 1) % 4)}
          aria-label="Rotate signal field"
        >
          ↻
        </button>
      </div>
    </figure>
  );
}
export function ProjectFigure({ kind }: { kind: string }) {
  const branch = kind === "wave", mobile = kind === "orbit";
  return (
    <svg viewBox="0 0 640 320" className={styles.thumb} role="img"
      aria-label={branch ? "Conceptual diagram: five branches connect to central sales reporting" : mobile ? "Conceptual diagram of Android daily sales entry" : "Conceptual diagram of transaction automation"}>
      <text x="30" y="32" className="diagramNote">CONCEPT DIAGRAM / NOT A PRODUCT SCREENSHOT</text>
      {branch ? <>
        {[0,1,2,3,4].map(i => <g key={i}>
          <path d={`M140 ${76+i*47} H280 V170 H390`} fill="none" stroke="currentColor" opacity=".32" />
          <rect x="30" y={58+i*47} width="110" height="34" rx="3" fill="currentColor" opacity=".09" />
          <text x="44" y={80+i*47}>Branch {i+1}</text>
        </g>)}
        <rect x="390" y="105" width="218" height="130" rx="4" fill="currentColor" opacity=".08" />
        <text x="412" y="138">Central reporting</text>
        <path d="M414 208h170 M432 194v-25 M466 194v-38 M500 194v-18 M534 194v-45 M568 194v-32" fill="none" stroke="currentColor" strokeWidth="8" />
      </> : mobile ? <>
        <rect x="80" y="61" width="170" height="225" rx="14" fill="none" stroke="currentColor" strokeWidth="2" />
        <text x="104" y="100">Daily sales</text>
        {[0,1,2].map(i=><path key={i} d={`M104 ${130+i*34}h120`} stroke="currentColor" opacity=".25" />)}
        <text x="104" y="258">Android / Flutter</text>
        <path d="M270 170h74" stroke="currentColor" />
        <text x="366" y="160">Sales entry</text><text x="366" y="187">on Android</text>
      </> : <>
        {["Transactions", "Apps Script", "Workflows"].map((label,i)=><g key={label}>
          <rect x={30+i*207} y="118" width="166" height="85" rx="4" fill="currentColor" opacity=".09" />
          <text x={44+i*207} y="166">{label}</text>
          {i<2 && <path d={`M${196+i*207} 160h41`} stroke="currentColor" />}
        </g>)}
        <text x="30" y="260">Google Apps Script + local n8n server</text>
      </>}
    </svg>
  );
}

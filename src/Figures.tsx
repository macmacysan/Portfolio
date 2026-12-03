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
  return (
    <svg viewBox="0 0 240 100" className={styles.thumb} aria-hidden="true">
      {Array.from({ length: 34 }, (_, i) => {
        const points = Array.from({ length: 101 }, (_, j) => {
          const t = (j / 100) * tau;
          if (kind === "orbit")
            return [
              120 + Math.cos(t) * 65 + Math.cos(t + i * 0.09) * 22,
              50 + Math.sin(t + i * 0.09) * 25,
            ];
          if (kind === "grid")
            return [j * 2.4, 20 + i * 1.7 + Math.cos(t * 2 + i * 0.09) * 12];
          return [
            j * 2.4,
            48 + Math.sin(t * 1.5 + i * 0.1) * Math.sin(t * 0.5) * 35 + i * 0.3,
          ];
        })
          .map((p) => p.join(","))
          .join(" ");
        return (
          <polyline
            key={i}
            points={points}
            fill="none"
            stroke="currentColor"
            strokeWidth=".8"
          />
        );
      })}
    </svg>
  );
}

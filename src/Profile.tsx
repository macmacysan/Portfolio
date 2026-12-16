import { useState } from "react";
import { visible, profile, skills, projects, accessibleProject } from "./content";
export function ProfessionalProfile() {
  if (!profile) return null;
  const p = profile,
    links = [
      { label: "Résumé", url: p.resume },
      { label: "Email", url: p.email && "mailto:" + p.email },
      { label: "LinkedIn", url: p.linkedin },
      { label: "GitHub", url: p.github },
      ...p.links,
    ].filter((l) => l.url);
  return (
    <div className="profile">
      {p.image && (
        <img
          loading="lazy"
          src={p.image}
          alt={p.fullName || "Profile portrait"}
        />
      )}
      <div>
      {p.fullName && <h3>{p.fullName}</h3>}
      {p.professionalTitle && <strong>{p.professionalTitle}</strong>}
      {!visible("hero") && p.tagline && <p>{p.tagline}</p>}
      {p.biography && <p>{p.biography}</p>}

      {p.availability && <p>Availability · {p.availability}</p>}
      {!!links.length && (
        <div className="linkList">
          {links.map((l, i) => (
            <a key={i} href={l.url}>
              {l.label}
            </a>
          ))}
        </div>
      )}
      </div>
    </div>
  );
}
export function ToolStrip() {
  const [paused,setPaused] = useState(false);
  const highlighted = skills.filter(s=>s.highlight);
  const tools = highlighted.length ? highlighted : skills;
  return <>
    <div className="toolRow">
      <div className="toolWindow">
        <div className="toolTrack" data-paused={paused}>
          {[0,1].map(n=><ul key={n} aria-hidden={n===1}>
            {tools.map(tool=><li key={tool.name}>{tool.name}</li>)}
          </ul>)}
        </div>
      </div>
      <button type="button" onClick={()=>setPaused(!paused)}>{paused?"Resume":"Pause"}</button>
    </div>
    <p className="toolNote">Don’t see your software? {visible("contact") ? <a href="#contact">Tell me what you use.</a> : "Other connections may be possible."}</p>
  </>;
}
export function TechnicalSkills() {
  return (
    <div className="skillGroups">
      <p>These are tools and skills I’m familiar with. Follow the project links for examples of where I’ve used them.</p>
      {[...new Set(skills.map(s => s.category || "Other"))].map(category => <details key={category}>
      <summary>{category}<span>{skills.filter(s => (s.category || "Other") === category).length} tools</span></summary>
      <ul className="skills">
      {skills.filter(s => (s.category || "Other") === category).map((s) => {
        const related = projects.filter(
          (p) => s.relatedProjects.includes(p.slug) && accessibleProject(p),
        );
        return (
          <li key={s.name}>
            {s.icon && (
              <img className="skillIcon" alt="" loading="lazy" src={s.icon} />
            )}
            <strong>{s.name}</strong>
            {s.category && <p>{s.category}</p>}
            {s.description && <p>{s.description}</p>}
            {s.proficiency && <p>{s.proficiency}</p>}
            {!!related.length && (
              <div className="linkList">
                {related.map((p) => (
                  <a key={p.slug} href={"#/project/" + p.slug}>
                    {p.title}
                  </a>
                ))}
              </div>
            )}
          </li>
        );
      })}
      </ul></details>)}
    </div>
  );
}

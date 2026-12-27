import { visible, profile, skills } from "./content";
import integrations from "./integrations.json";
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
// Skills marked as highlights lead; integrations.json lists apps with an official n8n node.
const strip = [
  ...skills.filter(s => s.highlight).map(({ name, icon }) => ({ name, icon })),
  ...integrations,
];
function Logos({ copy = false }: { copy?: boolean }) {
  return <ul aria-hidden={copy || undefined}>
    {strip.map(({ name, icon }) => {
      const showName = !icon || name !== "Zapier";
      return <li key={name}>
        {icon && <img src={icon} alt={showName ? "" : name}/>}
        {showName && name}
      </li>;
    })}
  </ul>;
}
export function ToolStrip() {
  return <section id="tools" className="toolStrip" aria-label="Tools I build with, and apps I can connect through n8n" tabIndex={-1}>
    <div className="marquee"><div><Logos/><Logos copy/></div></div>
  </section>;
}

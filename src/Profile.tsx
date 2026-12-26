import { visible, profile, skills } from "./content";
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
      {!visible("hero") && p.image && (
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
  return (
    <ul id="tools" className="toolLogos" aria-label="Business and automation tools" tabIndex={-1}>
      {skills.filter(s => s.highlight).map(({name, icon}) => {
        const showName = !icon || !["Zapier", "HubSpot"].includes(name);
        return <li key={name}>
          {icon && <img src={icon} alt={showName ? "" : name}/>}
          {showName && name}
        </li>;
      })}
    </ul>
  );
}

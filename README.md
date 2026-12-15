# Signalform

A static React, TypeScript and Vite portfolio. The existing SVG signal field, responsive layout and section switches are shared across preview and published builds.

## Run and verify

Use Node 22.12+ and npm. Run `npm ci` and `npm run dev`. Run `npm test` for the content checks, then `npm run build` for checks, TypeScript and the production bundle. Preview the build with `npm run preview`. Deploy `dist/` at a static web root. Project deep links use hashes and survive refreshes. For subdirectory hosting, configure Vite's base and prefix authored root-relative asset URLs accordingly.

## Publishing

Set `publishingMode` in `src/content/config.json`. The default `auto` shows samples during development and includes only published records during a production build. `published` previews that restricted selection locally. `preview` deliberately includes all records, including in a template demonstration build. Rebuild after changing content.

Give every project, profile, demo, skill, resource or list entry a `publication` of `sample`, `placeholder` or `published`. Review the whole record, including its Markdown, attachments and links, before marking it published. The build validates records before filtering and supplies the browser with the selected dataset. Navigation, case routes, related-project links and section visibility use that dataset. Keep private or unreleased files outside `public/`: Vite copies that directory verbatim. Never store secrets in content.

The brand, role, hero title lines, contact instructions, headings and navigation labels in the site/config files are public interface copy in all modes. `introPublication` controls the hero introduction. The template label appears in preview. Until professional content is approved, the default public build presents the hero and local contact draft form.

## Authoring

Runtime schemas in `content/schema.mjs` and their derived TypeScript models in `src/types.ts` define the formats. Copy records from `examples/` into the corresponding content file. Example media URLs illustrate paths; supply your own assets. Optional strings can be omitted or left empty. Omit missing media objects and incomplete links. Use root-relative asset paths and HTTPS external URLs.

| Content | Where and how to edit |
| --- | --- |
| Profile | Edit `src/content/profile.json`. Populate verified name, portrait, title, tagline, biography, location, availability, résumé URL, email, LinkedIn, GitHub and labeled professional links. The About section hides empty fields. A visible email switches contact from local text download to a mail-app draft. Update the contact instructions when enabling email. |
| Projects | Pair `src/content/projects/<slug>.json` with `<slug>.md`. Use lowercase hyphenated slugs. Metadata drives both indexes, deep links, search and sorting. Editorial order uses ascending numeric order and then slug. Category and status filters derive from visible records. Search covers title, summary, classification, category, status, technologies and integrations. |
| Case studies | Use GitHub-flavored Markdown including headings, lists, code fences, tables and task lists. Raw HTML is escaped. Use root-relative or HTTPS links and images. Optional cover, screenshots and diagrams need descriptive alt text. Videos are labeled links. Workflow downloads should use local files. |
| Skills | Append objects to `src/content/skills.json`. Name and publication are required. Optional category, icon, description, proficiency and related project slugs supply detail. Only accessible cases receive links. |
| Lab | Append a discriminated demo record to `src/content/demos.json`. The six shapes in `examples/demos.json` cover step execution, workflow inspection, choice forms, keyword chat, local text-file word counts and webhooks. Names must be unique. |
| Lists and resources | Use records in `site.json` under `lists`. Timeline and text records have text and publication. Download entries have label, file and publication. See `examples/list-entries.json`. |
| Sections | Preserve the keys in `config.enabled`. Toggle sections and navigation items independently. Order section headings in `site.sections` and navigation in `config.navigation`. To add a list section, add its switch, heading, list and optional navigation entry. For a new data shape, extend the schema, loader, TypeScript model, visibility predicate and renderer. |
| Design | Edit existing tokens and layout in `src/style.css`. The interactive SVG and its module styles live in `src/Figures.tsx` and `src/Figure.module.css`. |

## Optional live integration

The webhook demo remains offline until both `enabled: true` and a same-origin `/api/...` endpoint are supplied. It sends an explicit user submission as JSON `{"input":"..."}` via POST and expects JSON `{"reply":"..."}`. The response renders as text. Provision the endpoint yourself, with authentication, request limits and secrets handled server-side. No backend is needed for the other demo types. The document example processes a local plain-text file up to 1 MB. The chat example uses configured replies.

## Dependencies

Marked compiles Markdown and Zod validates authored JSON in the Vite content loader. Both are development dependencies. The browser receives the filtered content and rendered case studies.

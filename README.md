# Signalform

Before changing the homepage, read the [portfolio direction and evidence](PORTFOLIO-STRATEGY.md).

A static React, TypeScript and Vite portfolio. The existing SVG signal field, responsive layout and section switches are shared across preview and published builds.

## Run and verify

Use Node 22.12+ and npm. Run `npm ci` and `npm run dev`. Run `npm test` for the content checks, then `npm run build` for checks, TypeScript and the production bundle. Preview the build with `npm run preview`. Deploy `dist/` at a static web root. Project deep links use hashes and survive refreshes. For subdirectory hosting, configure Vite's base and prefix authored root-relative asset URLs accordingly.

## Publishing

Set `publishingMode` in `src/content/config.json`. The default `auto` shows samples during development and includes only published records during a production build. `published` previews that restricted selection locally. `preview` deliberately includes all records, including in a template demonstration build. Rebuild after changing content.

Give every project, profile, demo, skill, resource or list entry a `publication` of `sample`, `placeholder` or `published`. Review the whole record, including its Markdown, attachments and links, before marking it published. The build validates records before filtering and supplies the browser with the selected dataset. Navigation, case routes, related-project links and section visibility use that dataset. Keep private or unreleased files outside `public/`: Vite copies that directory verbatim. Never store secrets in content.

The brand, role, hero title lines and endings, contact instructions, headings and navigation labels in the site/config files are public interface copy in all modes. `introPublication` controls the hero introduction. Without live booking, public visitors can email Mark. Only preview shows the simulated calendar.

In `src/content/site.json`, use `title` for fixed lines and optional `titleEndings` for phrases without final punctuation. For example, `"title": ["You run", "the business.", "I automate"], "titleEndings": ["the follow-ups", "the bookings"]`. Each phrase shows for 2.8 seconds while the hero is on screen. The pause button stops the rotation, and reduced motion starts with the first phrase as a still. Each phrase’s key icon is set in `src/HeroScene.tsx`; an unknown phrase uses the route icon. Service headings use the same icon list. Omit `titleEndings` for a static title.

## Authoring

Runtime schemas in `content/schema.mjs` and their derived TypeScript models in `src/types.ts` define the formats. Copy records from `examples/` into the corresponding content file. Example media URLs illustrate paths; supply your own assets. Optional strings can be omitted or left empty. Omit missing media objects and incomplete links. Use root-relative asset paths and HTTPS external URLs.

| Content | Where and how to edit |
| --- | --- |
| Profile | Edit `src/content/profile.json`. Populate verified name, portrait, title, tagline, biography, location, availability, résumé URL, email, LinkedIn, GitHub and labeled professional links. The About section hides empty fields. A visible email switches contact from local text download to a mail-app draft. Update the contact instructions when enabling email. |
| Projects | Pair `src/content/projects/<slug>.json` with `<slug>.md`. Use lowercase hyphenated slugs. Metadata drives both indexes, deep links, search and sorting. Editorial order uses ascending numeric order and then slug. Category and status filters derive from visible records. Search covers title, summary, classification, category, status, technologies and integrations. |
| Case studies | Use GitHub-flavored Markdown including headings, lists, code fences, tables and task lists. Raw HTML is escaped. Use root-relative or HTTPS links and images. Optional cover, screenshots and diagrams need descriptive alt text. Videos are labeled links. Workflow downloads should use local files. |
| Skills | Append objects to `src/content/skills.json`. Name and publication are required. Optional category, icon, description, proficiency and related project slugs supply detail. Only accessible cases receive links. |
| Lab | Append a discriminated demo record to `src/content/demos.json`. The six shapes in `examples/demos.json` cover step execution, workflow inspection, choice forms, keyword chat, local text-file word counts and webhooks. Names must be unique. Simulations can add a nonempty `scenarios` array. Each scenario has a label, ordered [step, explanation] pairs in `steps` and a required `note`. The first published simulation with scenarios appears on Overview. |
| Lists and resources | Use records in `site.json` under `lists`. Timeline and text records have text and publication. Download entries have label, file and publication. See `examples/list-entries.json`. |
| Sections | Preserve the keys in `config.enabled`. Toggle sections and navigation items independently. Order section headings in `site.sections` and navigation in `config.navigation`. To add a list section, add its switch, heading, list and optional navigation entry. For a new data shape, extend the schema, loader, TypeScript model, visibility predicate and renderer. |
| Design | Edit existing tokens and layout in `src/style.css`. The interactive SVG and its module styles live in `src/Figures.tsx` and `src/Figure.module.css`. |

## Optional live integration

The webhook demo remains offline until both `enabled: true` and a same-origin `/api/...` endpoint are supplied. It sends an explicit user submission as JSON `{"input":"..."}` via POST and expects JSON `{"reply":"..."}`. The response renders as text. Provision the endpoint yourself, with authentication, request limits and secrets handled server-side. No backend is needed for the other demo types. The document example processes a local plain-text file up to 1 MB. The chat example uses configured replies.

## Dependencies

Marked compiles Markdown and Zod validates authored JSON in the Vite content loader. Both are development dependencies. The browser receives the filtered content and rendered case studies.

Homepage lists in src/content/site.json use required publication and text, with an optional heading for service descriptions and FAQ questions. The time list supplies the calculator introduction. Empty or disabled lists hide their section. Auto mode shows samples locally and excludes them from production builds.

## Card images, hover clips and tools

Every project uses a 16:9 cover. Set `cover.src` and `cover.alt` in its JSON under [projects](src/content/projects/). For the booking and email simulations, use the matching `card` object in [demos.json](src/content/demos.json). A simulation with a card appears in the library’s Interactive demos tab when automation_lab is enabled. Shared template images live in [public/previews](public/previews/). Use a new name to change just one card.

Add `cover.label` to print a short note on the image, such as `"label": "Sample screen"`. Use it on every cover that isn't a real screenshot. The three featured covers are illustrations with invented data, drawn in [assets/preview-screens](assets/preview-screens/). To change one, edit its HTML, capture it at 960 × 540 with a 2× scale and save a 1600 × 900 WebP in `public/previews`. Remove the label only when a real, approved screenshot replaces it.

For a public, silent preview, put a short 16:9 MP4 in public/previews and add `"previewVideo": "/previews/booking.mp4"` beside the cover object. This optional field is separate from the full case study video links. The poster remains until playback starts. Mouse hover and keyboard focus start the clip, Escape stops it, and Play works on touch and with reduced motion. Keep essential information in the text and alt description. Never put private recordings or unredacted client data in public, even for drafts.

Set `highlight` to true on published skills to place them first in the scrolling tools row below the hero. Use a root-relative `icon` path or omit it to display the name. The apps after them come from `src/integrations.json`; list only apps with an official n8n node.

## Projects and tools

Open `#project_library` for project filters, `#/demos` for interactive examples or `#/tools` for the full list of tools and related work. The homepage Projects grid shows all accessible published projects in editorial order. The featured_projects switch controls the grid. With project_library disabled, only projects marked featured remain accessible. All three routes use the same publication filters as the homepage.

## Discovery calls and local chat

Both #contact and #discovery open the same scheduler. See [n8n booking setup](BOOKING.md) for the optional server connection. The old /api/contact email function is independent and no longer called by this UI.

The floating assistant in src/PortfolioChat.tsx uses local keyword matching and the publication-filtered services and assistant lists in src/content/site.json. Keep each assistant entry’s publication, heading and text together. Empty the assistant list to hide it. Chat is held in memory only, with no model, credentials or network requests. A future local model should be connected through an opt-in same-origin server route.

Project JSON may include a nonempty `stages` list of [label, explanation] pairs. The five-store diagram substitutes the selected store number for `{branch}`. Other cases show the steps in order. Review and publish the explanations with their parent case.

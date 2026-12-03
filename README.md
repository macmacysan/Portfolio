# Signalform

A static React, TypeScript, and Vite portfolio for an AI Automation Specialist. The violet signal field, project illustrations, and lab simulation are drawn locally. All seeded professional material is illustrative.

## Run and deploy

Use Node 22.12+ and npm. Run `npm ci`, then `npm run dev`. Run `npm run build` to validate content, type-check, and build into `dist/`. Use `npm run preview` to inspect the production bundle. Deploy the contents of `dist/` to a static web root. For subdirectory hosting, pass the deployment prefix to Vite with `--base` and use matching paths for downloads. Hash-based project links survive reloads without server rewrites.

## Edit content

- **Identity and home.** Edit `src/content/site.json` for the brand, role, hero title lines, introduction, biography, template label, contact copy, and section headings. Update the initial browser title in `index.html` when rebranding.
- **Visibility and navigation.** Edit `src/content/config.json`. The supplied switches control each section. Each navigation entry has its own label, target section key, and enabled flag. Empty collections and disabled sections disappear along with their navigation links. Reorder navigation entries or the section headings in `site.json` to change their order. The hero leads when enabled.
- **Projects.** Add `src/content/projects/my-project.json` and `my-project.md`. Copy an existing pair. Use a unique lowercase, hyphenated slug. Metadata includes title, category, summary, numeric order, featured boolean, and figure style (wave, orbit, or grid). Both indexes and the `#/project/my-project` route derive from the files. The library lists all projects. When only the showcase is enabled, only featured cases are accessible. Markdown supports paragraphs and level-two headings separated by blank lines. HTML is rendered as text.
- **Skills and other lists.** Add strings to the corresponding array under `lists` in `site.json`. Technical tools, capabilities, services, and methodology have separate arrays. For timeline entries, include the date and description in each string, ordered as they should appear. Enable experience, education, certifications, testimonials, and articles only when their content is ready.
- **Demonstrations.** Append an object to `demos` with a unique name and an ordered array of `[step label, output description]` pairs. The lab supports manual inspection and step-by-step simulated execution. All output is deterministic and local. A live integration needs its own server-side credential handling and explicit live status.
- **Downloads.** Place a file under `public/downloads/`. Add an object such as `{"label":"Workflow worksheet","file":"/downloads/worksheet.pdf"}` to `lists.resources`, then enable resources.
- **Contact.** By default the form downloads a text draft locally. Set `contactEmail` to the intended public address and update the contact copy to enable a prefilled email draft in the visitor's mail app. Sending remains the visitor's action.
- **New sections.** Add the key to the enabled map and section headings. For a text list, add a same-key array under `lists`. The default renderer picks it up automatically. For a new content shape, add its visibility predicate in `src/content.ts` and its renderer in `Body` in `src/main.tsx`. Add a navigation entry if desired.
- **Design.** Global tokens and responsive layout live in `src/style.css`. The SVG figures use `src/Figure.module.css`. Reusable content components live in `src/components.tsx`.

Before publishing, review every example, replace the placeholder copy and case studies with approved content, and update the template label. Keep unsupported credentials, results, and testimonials empty.


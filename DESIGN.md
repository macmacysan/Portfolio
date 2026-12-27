# Mark Joseph Verdadero — Personal Operating System

Current visual system · December 2026

## Product expression

The portfolio behaves like a small, legible software product built by its subject. The sticky header has no box, line or name of its own: the lime MV mark on the left and plain text links on the right, on the hero’s own background. Content fades out as it scrolls under it, and past the hero a hairline marks its edge. A lime underline marks the section on screen. Mark’s full name appears once, in the hero. On phones a fourth navigation item moves the links to a second row. The hero is one overlapping scene: Mark’s cut-out portrait stands in front of a giant graphite key, and a smaller key ends the rotating headline and rests on the portrait’s shoulder. Never box the portrait or let headline text cross the giant key. Keep that key dark so it separates the portrait without competing with it; in the hero, lime belongs to the small key, the tick and the main button. Place the copy and actions first on narrow screens. Follow the hero with one slow marquee of monochrome logos: Mark’s highlighted tools, then apps n8n connects to. It has no visible label or button, pauses on hover, and becomes a still, wrapped list for reduced motion. Only All projects has a separate view. Navigation jumps to homepage sections, case studies open inline, and the discovery calendar sits below the FAQ.

## Visual language

- Use one near-black background with warm off-white text for every section. Sections fade into each other; no rules, borders or alternating backgrounds between them.
- Section titles use `Heading` in `src/HeroScene.tsx`: Geist, tight leading, two lines with the second stepped in, like the hero. Lines under them stay muted Nunito Sans.
- Electric leaf green is reserved for focus, active states, execution and primary actions. Spacing and graphite tiles structure the interface.
- Geist sets headlines. Nunito Sans carries the header, the hero identity line, actions and body copy. Monospace labels are limited to state, provenance and technical annotations. Serif italics are reserved for occasional emphasis, never interface labels.
- Use compact top navigation and an open canvas. Place annotations beside the work they explain.
- Give each homepage section its own layout, built from the hero’s parts (graphite shapes, 3D keys, a black-and-white portrait): project screens alternate sides on a tilted graphite slab with one key over the lower corner, services are large rows led by a key, process is one connected route of numbered keys, About is a portrait beside the biography and decisions, FAQ is two columns of graphite tiles, and the closing section is the discovery call calendar. Keys must not cover figures or labels in a screen.
- The discovery call calendar is one full-width graphite panel with a white key over its top edge. The month and the chosen time use the hero’s stepped type. Days, times and choices are flat graphite tiles; the chosen day becomes the lime 3D key. Confirmation uses the dark key with its tick.
- No decorative waves between sections, grid texture, gradient wash, generic terminal, or disconnected diagram. Workflow visualizations must explain a request, a decision, a route, or an outcome.

## Accent strategy

Reserve leaf green for primary actions, focus, selected routes, active workflow steps, the last process step, small 3D keys and the chosen option in the calendar. Keep headline text off-white. Pair color with explicit labels or shape changes.

## Interaction and accessibility

- Use the shared inquiry simulation on Overview and in the Lab. Provide selectable scenarios, inspectable steps, an engineering note and reset. No external requests.
- Existing automation demonstrations retain their sample-data and simulation labels.
- Navigation reflects configured section visibility. Hash routes continue to support project cases, demos, tools and contact.
- When the headline changes task, its key shows that task and presses, then the dark key draws its tick. Keep this as the hero’s only automatic motion. It is quick, and still for reduced motion.
- Scroll motion lives in `src/motion.css` and always follows the scroll position. Give each section a movement that suits its layout: hero lines part and keys lift, project screens open, service keys roll in, the process route draws itself, FAQ columns slide from their own side. Entrances must finish by mid-screen, show at once for keyboard focus, and stay off for reduced motion, print and browsers without scroll timelines. Inside a box that scrolls or hides overflow, use a named timeline from an outer element; `view()` would track the box.
- Respect reduced motion, retain visible keyboard focus, semantic controls, contrast, and narrow-screen natural scrolling.

## Content and evidence

Professional facts stay JSON-backed and project prose stays in paired Markdown. The project library follows publication configuration and labels unverified drafts. Homepage evidence remains published work. Do not add measured results, client claims, or platform delivery claims without source evidence.

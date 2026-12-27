# Mark Joseph Verdadero — Personal Operating System

Current visual system · December 2026

## Product expression

The portfolio behaves like a small, legible software product built by its subject. The borderless sticky header uses an MV home link, inline navigation and a contact link. On small screens a fourth navigation item moves the links to a second row. The hero is one overlapping scene: Mark’s cut-out portrait stands in front of a giant lime key, and a smaller key ends the rotating headline and rests on the portrait’s shoulder. Never box the portrait or let headline text cross the lime key. Place the copy and actions first on narrow screens. Follow the hero with a static row of monochrome tool logos. Only All projects has a separate view. Navigation jumps to homepage sections, case studies open inline, and the discovery calendar sits below the FAQ.

## Visual language

- Use a consistent near-black background with warm off-white text.
- Electric leaf green is reserved for focus, active states, execution and primary actions. Fine green-gray dividers structure the interface.
- Nunito Sans carries identity, navigation and body copy. Geist sets the headline. Monospace labels are limited to state, provenance and technical annotations. Serif italics are reserved for occasional emphasis, never interface labels.
- Use compact top navigation and an open canvas. Place annotations beside the work they explain.
- Give each homepage section its own layout: services as large rows led by a 3D key, process as one connected route, About as a portrait beside the biography and decisions, FAQ as two columns. Don’t return to a left heading with a numbered list on the right.
- In the discovery call calendar, everything you can choose is a keycap: available days, times, meeting apps and tasks. The chosen one is lime and pressed in; unavailable days are plain numbers. The details step shows the date on the lime 3D key, and confirmation uses the dark key with its tick.
- No decorative waves between sections, grid texture, gradient wash, generic terminal, or disconnected diagram. Workflow visualizations must explain a request, a decision, a route, or an outcome.

## Accent strategy

Reserve leaf green for primary actions, focus, selected routes, active workflow steps, the last process step, 3D keys and the pressed keycap in the calendar. Keep headline text off-white. Pair color with explicit labels or shape changes.

## Interaction and accessibility

- Use the shared inquiry simulation on Overview and in the Lab. Provide selectable scenarios, inspectable steps, an engineering note and reset. No external requests.
- Existing automation demonstrations retain their sample-data and simulation labels.
- Navigation reflects configured section visibility. Hash routes continue to support project cases, demos, tools and contact.
- When the headline changes task, its key shows that task and presses, then the dark key draws its tick. Keep this as the hero’s only automatic motion, with a visible pause control.
- Scroll motion lives in `src/motion.css` and always follows the scroll position. Give each section a movement that suits its layout: hero lines part and keys lift, project screens open, service keys roll in, the process route draws itself, FAQ columns slide from their own side. Entrances must finish by mid-screen, show at once for keyboard focus, and stay off for reduced motion, print and browsers without scroll timelines. Inside a box that scrolls or hides overflow, use a named timeline from an outer element; `view()` would track the box.
- Respect reduced motion, retain visible keyboard focus, semantic controls, contrast, and narrow-screen natural scrolling.

## Content and evidence

Professional facts stay JSON-backed and project prose stays in paired Markdown. The project library follows publication configuration and labels unverified drafts. Homepage evidence remains published work. Do not add measured results, client claims, or platform delivery claims without source evidence.

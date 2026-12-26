# Working on Signalform

- Apply the [Client Risk & Trust Framework](PORTFOLIO-STRATEGY.md#client-risk--trust-framework) when planning or reviewing layouts, copy, features, case studies and interactive experiences.
- Before changing positioning or selecting featured work, consult [portfolio strategy](PORTFOLIO-STRATEGY.md) and [client requirements](CLIENT-REQUIREMENTS.md).
- When reviewing new job posts or portfolio references, save useful findings using the templates in those files. Update existing entries by source URL. Separate confirmed requests, inferred needs and verified experience. Omit private client details.

- Follow the [accent strategy](DESIGN.md#accent-strategy) when changing colors, buttons or interactive states.
- Preserve the established layout, custom CSS, section switches and SVG controls. Keep professional content in JSON and project prose in paired Markdown.
- Use `content/schema.mjs` as the schema source. Extend the derived types, build loader, examples and documentation together. Missing publication metadata must fail validation.
- Treat samples as unverified. Check publishing at the data boundary, including deep links, related projects and empty sections. Keep private files outside public assets.
- Keep browser-only simulations explicit. Keep credentials and authorization on the server. Live webhook endpoints must be opt-in and same-origin.
- Preserve keyboard access, responsive layout, text alternatives and status announcements. Keep new controls styled with the existing tokens.
- Run `npm test` and `npm run build`. Exercise preview and published views, case reloads, project filters, hero rotation, lab controls, keyboard focus and the narrow-screen contact form after relevant changes.

## Design Autonomy

The agent is authorized to independently evaluate, select, and implement design directions.

Concept exploration, design reviews, and challenger comparisons may be performed internally. Do not require manual design approval unless explicitly requested by the user.

Prioritize originality, modern minimalism, technical identity, usability, accessibility, performance, and maintainability.

Follow mandatory tool requirements, but avoid unnecessary approval checkpoints.

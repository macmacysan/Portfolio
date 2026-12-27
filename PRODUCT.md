# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Owners and operations teams hiring Mark for AI automation, integrations and custom software. They need evidence of delivery, clarity about costs and a practical next step.

## Product Purpose

Mark Joseph Verdadero's portfolio presents his AI automation and software development services, capabilities, and delivered work. Success means a business starts an inquiry about automation work.

## Positioning

See [Portfolio strategy](PORTFOLIO-STRATEGY.md) for client priorities, evidence, and proposed copy.

The portfolio presents practical automation alongside custom software development, grounded in seven years of software development and five years of automation experience. Work includes AI agents, automated workflows, custom applications, and POS and reporting systems used across five retail branches.

## Operating Context

Business prospects review case studies and try browser simulations to assess how Mark would handle their workflows. They can email Mark directly or use the discovery-call calendar to request a time by email, or to book one when live booking is enabled.

The homepage contains the Lab, about section, toolkit, FAQ and discovery calendar. All projects is the only separate destination. Open cases inline and keep project filters intact.

## Capabilities and Constraints

- Services presented include AI agent development, workflow automation, API and system integration, CRM and lead automation, reporting and dashboards, and custom software development.
- Published project records describe business transaction automation, an Android point-of-sale system, and a multi-branch POS and reporting dashboard.
- The portfolio describes solutions as simple, reliable, and maintainable.
- The automation lab uses sample data to demonstrate customer inquiries, appointments, email, sales reports, content, and accounting. Clearly label simulations and distinguish them from delivered client work.
- Without live booking, the calendar offers weekday working hours in the visitor’s time zone as suggestions, not real availability. Submitting opens an email the visitor sends themselves. The site must say that nothing is booked until Mark confirms. Keep the email address visible as a fallback.
- Live booking requires explicit configuration on both the client and server. Use the same-origin `/api/booking` endpoint and keep credentials and authorization on the server. See [booking setup](BOOKING.md).
- Keep private files outside public assets and restrict published views and deep links to approved records.

## Brand Commitments

The existing portfolio uses the name Signalform and identifies Mark as an AI Automation Specialist and Software & Systems Developer. Its current public voice describes practical work that reduces manual effort and connects business systems. The user wants to overhaul the current design; no visual style is specified here.

## Evidence on Hand

- `src/content/profile.json`: professional title, biography, location, email, LinkedIn, GitHub, and portfolio link.
- `src/content/projects/`: published project records and paired Markdown case studies for the POS, reporting, and automation work.
- `src/content/skills.json`: published skills and tools.
- `src/content/demos.json`: six published workflow simulations.

## Product Principles

- Reduce manual work through practical automation.
- Connect business systems where that improves operations.
- Build simple, reliable, maintainable software.

## Accessibility & Inclusion

Preserve keyboard access, visible focus, semantic controls, text alternatives, and readable contrast. Announce status changes during simulations and booking. Respect reduced-motion preferences and keep forms usable with natural scrolling on narrow screens. No formal conformance level has been specified.

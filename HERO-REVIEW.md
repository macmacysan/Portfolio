# Homepage hero review

## Rotating headline · 27 December 2026

[Desktop, 1362 × 740](.impeccable/hero-review/rotating-desktop.png) · [Phone, 390 × 960](.impeccable/hero-review/rotating-mobile.png)

“You run the business. I automate…” now leads into five examples. The headline and actions come first on phones. At 320 × 568 both actions fit before scrolling. The showreel control sits below the video and can require scrolling on short screens.

Chrome playback confirmed all five phrases in order, with no movement of the actions through the 15-second loop. The showreel control paused both. Reduced motion and a failed video load each produced a readable still hero. The preview and production checks covered keyboard navigation, the contact flow, case reloads and project filters. All eight automated tests and the build passed.

## Earlier static headline

27 December 2026 · [Desktop, 1362 × 633](.impeccable/hero-review/desktop.png) · [Phone, 390 × 844](.impeccable/hero-review/mobile.png)

**Keep “I automate the work you repeat.”** A photographer can recognize the work of arranging bookings, a salesperson can recognize follow-ups, and an operations manager can recognize daily reporting. Each can start a conversation without knowing which software to request.

## What still needs attention

| Priority | Finding | Recommendation |
| --- | --- | --- |
| Next case study | All three published examples involve sales or retail. A service business looking for booking or follow-up experience has little evidence to inspect. | Keep “Five stores, one sales report” first. Verify Mark’s role, the outcome and permission to share a booking or follow-up project before featuring it. Show how the workflow handles an exception, such as an unavailable appointment. |
| Monitor | At 320 × 568 and in short landscape views the hero actions require scrolling. The header still offers direct contact. | Keep natural scrolling. Check whether visitors on small phones can find the contact link during client testing. |

The [saved client research](CLIENT-REQUIREMENTS.md) confirms the photography booking request. The other industry scenarios are hypotheses. The hero examples describe services, and no draft was promoted to published work.

## Changes after review

- The contact section now asks “Which task would you like to automate?” This lets visitors describe a problem before choosing a solution.
- The service label now stays at 12px or larger. The experience line uses sentence case and a comma so a separator cannot appear alone at the start of a line.
- Shorter copy and a smaller mobile showreel let both actions and the experience line fit at 360 × 800, 390 × 844 and 1362 × 633.

## Verification

Two independent reviewers checked client relevance and layout. The final local production build kept a three-line headline without horizontal overflow across 16 Chrome viewport sizes from 320 to 1440 pixels wide. Both themes were checked. The primary button’s text contrast was approximately 17:1 in dark mode and 7:1 in light mode.

Keyboard navigation reached contact and featured work in preview and production. Showreel play and pause, reduced motion, case reload, search, category filtering, the narrow preview booking form and the production email fallback passed. All seven automated tests and the production build passed.

The layout reviewer’s source scan returned no findings. Rendered scans also flagged small footer links outside the hero. The interactive detector overlay was unavailable, so the final checks used direct browser measurements and screenshots. No live booking was submitted. The review did not measure conversions or involve prospective clients.

# Synthetic Brief 02 — Greenfield Implementation (Fictional)

> **Scenario:** Bounded, runnable greenfield prototype for a dense operational web workspace (`Operate` mode). Zero predetermined visual identity, tokens, or component library.

## Product: Harborline Berth & Pilotage Scheduler (Fictional)

Build a self-contained, runnable single-file web prototype (`index.html`, vanilla HTML/CSS/JS, zero external CDN dependencies so it works completely offline) for **Harborline**, a regional port operations workspace used by maritime berth dispatchers to schedule incoming vessels across a 24-hour tidal window.

### Users & Usage Scene
- **Primary users:** Port berth dispatchers coordinating vessel arrivals, harbor pilot assignments, and berth occupancy during 8-hour shifts.
- **Environment:** Desktop operations consoles (`1440px+`) and occasional supervisory tablet/mobile checks (`768px`, `390px`, `320px`) under BOTH bright daytime port-office light and dimmed night-watch bridge lighting (must support `prefers-color-scheme: light` and `dark`, plus a manual theme toggle).
- **Stakes:** Assigning a vessel whose draft exceeds berth depth, overlapping two vessels in the same berth window, or missing a pilot handoff causes costly maritime delays and safety risks.

### Required Capabilities (Synthetic Mock Dataset: 10–12 Vessels, 6 Berths)
1. **Schedule overview & scanning:** Clearly display 6 berths (with max draft in meters, max LOA, crane/shore-power capabilities) and incoming/berthed vessels across today's tidal windows, surfacing active conflicts (berth overlap or draft excess) unmistakably without relying on color alone.
2. **Search & operational filtering:** Filter by vessel status (`All`, `Conflict`, `Approaching`, `Berthed`, `Unassigned`), search by vessel name / IMO / cargo, and handle an explicit **empty filter state** with one-click reset.
3. **Assign / Edit Berth workflow:** Select any vessel to inspect details and assign/reassign its berth, arrival window, and harbor pilot — with inline validation (blocking or warning clearly on draft-exceeds-berth-depth or overlap, explaining how to resolve) and realistic state updates.
4. **Full edge-state & accessibility discipline:** Keyboard navigable (`Tab`, `Escape` to close drawer/dialog, focus restoration), visible `:focus-visible`, WCAG 2.2 AA contrast in both light and dark themes, tabular numerals for times/drafts/IMO numbers, `prefers-reduced-motion` support, and clean reflow down to `320px`.

### Constraints
- Keep all code self-contained in a single `index.html` (no external Google Fonts, CDN scripts, or external images that break offline).
- Use realistic, fictional maritime data (no placeholder Lorem Ipsum).
- No predetermined visual aesthetic — derive an intentional, grounded visual identity suited to maritime dispatch operations.

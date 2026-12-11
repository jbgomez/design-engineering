# Visual, Typographic, Interaction State & Copy Craft Standards

Use for visual composition, state legibility and copy across builds, refinements, modernization and reviews. Apply the project's platform idioms, primitives and semantic tokens. Deliberate project conventions override starting heuristics unless they fail an accessibility or usability gate.

---

## 1. Design-System Stewardship (Using Existing Libraries Like a Principal)

Avoid both extremes when working with an established component library and token system (Base UI, Radix, Tailwind, CSS variables, SwiftUI, Material 3 / Jetpack Compose, Qt Quick, GTK):
- **Never bypass the system** with stray raw color literals or ad-hoc wrappers when semantic tokens and primitives exist.
- **Never hide behind stock defaults** as an excuse for dull UX: most visual craft comes from **layout architecture, whitespace rhythm, typographic scale contrast, focal emphasis, and subtraction** composed from existing primitives.
- **Extend cleanly when earned:** If a clearly superior experience requires a missing semantic surface tier, density variant, or composite pattern, propose it explicitly as a reusable token/component extension rather than hacking local overrides.

---

## 2. Composition, Hierarchy & Spacing Physics

- **Strict visual emphasis budget (stop visual static):** Every viewport should have **one unmistakable focal point** (highest scale, contrast, or solid accent), **2–3 calm supporting regions**, and everything else receding into quiet neutral ink or progressive disclosure. When every stat, pill, icon, and button shouts equally, nothing guides the eye.
- **Diagnose quantity separately from intensity:** If a screen feels *busy*, remove, combine, reorder, or progressively disclose content. If it feels *loud*, dial down competing color, borders, scale, weight, surfaces, and motion while preserving one deliberate anchor (restraint must never flatten hierarchy into sterile sameness).
- **Kill "AI-splaining" (redundant helper prose):** Delete explanatory subtitles that merely restate their heading (*"Manage your workspace settings and preferences below"*). Clear headings, scannable layout, and concrete microcopy reclaim vertical real estate.
- **Card & containment restraint (anti-nesting-doll rule):** Use cards only when discrete, independent, or interactive items genuinely need containment — never as a default wrapper around every section, stat, or list. Escalate strictly in order:
  1. Whitespace & shared alignment edges
  2. Subtle surface tint shift or single hairline divider
  3. A single bordered/elevated container only when space and tint cannot carry the grouping
- **Catch nested boxes early:** Avoid bordered/padded cards nested inside bordered/padded panels. Parallel borders create visual noise, and nested padding compounds silently — shrinking usable real estate on dense workspaces and narrow viewports. Inside an existing panel, drawer, dialog, or card, structure interiors with spacing, typography, hairlines, or flat tinted bands.
- **Relational spacing physics:** Every gap expresses a relationship (`within unit < between peers < between groups < between sections`, stepping `~1.5–2×` between tiers):
  - *Single gap owner:* Let the parent stack or grid own spacing; direct children must not stack competing outer margins.
  - *Headings & annotations bind to their object:* Headings sit closer to what follows (more space above than below); captions, helpers, units, and legends sit closer to what they qualify than to anything else (`space after ≥ 2× space before`).
  - *Container padding floor:* Padding inside any bordered or tinted container must be at least as large as its largest internal gap, with zero outer margin on first/last children.
  - *No accidental empty voids & honest peer scale:* Rebalance underfilled split columns or orphaned grid cells. Keep equivalent peers at identical type roles/sizes (never shrink one peer's font because its title is longer), and never force one decisive item and three minor notes into four identical boxes.
- **Shared alignment edges & optical alignment:** Establish a small set of vertical/horizontal alignment axes without ragged stair-stepping. Adjust optical weight where mathematical centering looks off (e.g., nudge directional play triangles; tighten padding slightly on the icon edge of icon+label buttons).
- **Concentric nested radii:** When a rounded container tightly frames a rounded inner element with uniform padding (`≤ 24px`), keep corners concentric: `outerRadius = innerRadius + padding` (or, when outer radius is fixed by tokens, `innerRadius = max(0, outerRadius - padding)`).
- **One primary action per view/region:** Secondary actions stay quieter; move `> 3–4` peer secondary actions into an explicit overflow menu or progressive disclosure.
- **Hint at hidden/scrollable content:** Never hide essential controls past an unmarked scroll edge; provide visual peeking, scroll shadows, or explicit disclosure cues.

---

## 3. Typography

- **Restraint in families & weights:** 1 well-tuned family is often ideal for `Operate` UI; 2 clearly contrasting families (e.g., serif display + crisp sans body) can serve `Read`/`Persuade`. Avoid pairing two near-identical sans-serifs.
- **Readable floors & weights:** Start prose body copy around `16px` (`1rem`); `Operate` controls/labels may step to `13–14px`, rarely under `12px`. Avoid ultra-thin weights (`100–300`) below `18px`. **Rewrite before shrinking:** never compress copy into tiny muted text to fit a tight box — tighten wording or adjust layout instead.
- **Unitless line-height by role:** Display `~1.05–1.15`, headings `~1.2–1.3`, body/wrapping copy `~1.45–1.65` (`≥ 1.4` for text wrapping past 2–3 lines). Use unitless multipliers rather than fixed pixel line-heights.
- **Comfortable measure:** Cap long-form prose at `60–75ch`. Data tables and expert toolbars may span wider intentionally.
- **Deliberate wrapping & numeric alignment:**
  - Balance short headings (`text-wrap: balance` on web) and smooth paragraph rags (`text-wrap: pretty`).
  - Use tabular numerals (`font-variant-numeric: tabular-nums` or platform equivalent) on tables, prices, timers, counters, and metrics so columns align and live updates never jitter.
  - On web, prefer standard CSS properties (`font-weight`, `font-variant-numeric`) over raw `font-feature-settings` / `font-variation-settings` so font fallbacks stay reliable.
  - Keep `text-align: start` in application UI (avoid full justification in interactive software).
- **Truncate with recovery:** Never truncate essential user data (`ellipsis` / `line-clamp`) without a keyboard-accessible way to read the full value (expand, detail view, or accessible tooltip).
- **Natural case & typographic punctuation:** Store copy in natural case and apply uppercase visually in styling rather than typing raw ALL CAPS into source text (preventing screen readers from spelling words out letter by letter). Use real ellipses (`…`), en/em dashes, non-breaking spaces (`10 MB`), and smart quotes in prose (straight quotes in code).

---

## 4. Data Tables & Visual Evidence

- **Header alignment matches cells:** Align text columns and their headers to start; align numeric columns and their headers (including totals and placeholders) to end — never center or left-align a header over right-aligned numbers.
- **Row baseline & column discipline:** Align table body cells to their first-line baseline (`vertical-align: baseline` on web; bottom-align multi-line column headers only). Give row-label columns enough width so short labels don't wrap while sibling columns sit empty; drop repeated category columns when grouping rows is clearer (unless sorting/filtering requires the column).
- **Shared comparison axes:** Size repeated horizontal bars or inline value comparisons inside one shared parent grid/subgrid (shared label, track, and value lanes) so every track aligns vertically regardless of label length.
- **Honest visual encoding:** Use zero baselines for length encodings (unless a clearly marked delta/range view answers the question better), prefer direct labels over distant legends when legible, and choose tables for exact lookup vs. charts when relationships read faster visually.

---

## 5. Color, Surfaces & Themes

- **Color strategy (match the Surface Mode & subject):** Choose deliberately rather than drifting into default gray+blue:
  - *Restrained* *(most `Operate` tools, dense workspaces, clinical/financial UIs)*: Neutral canvas & ink carrying >90% of pixels, one primary accent strictly for focal actions/selection, and status hues only when semantically active.
  - *Committed* *(opinionated `Read`/`Persuade` brands, craft tools)*: A distinct tinted ground or signature primary hue paired with a tight neutral ramp and one high-contrast action accent.
  - *Full Palette* *(editorial publications, data-rich products, multi-category catalogs)*: Multiple coordinated domain hues with strict role separation so categorical/brand color never clashes with semantic danger/warning states.
  - *Drenched* *(expressive `Experience`/`Persuade` showcases)*: Bold full-bleed color fields carrying mood directly while preserving `≥ 4.5:1` / `≥ 3:1` contrast on all foreground content.
- **Role-based semantic tokens:** Separate raw palette primitives (`--slate-700`) from semantic roles (`--surface-canvas`, `--surface-elevated`, `--text-primary`, `--text-secondary`, `--border-subtle`, `--accent-solid`, `--status-danger`). Components reference semantic roles only; never borrow a border token for text.
- **Disciplined hue separation:** Anchor the palette in one coherent neutral ramp plus the primary/status ramps required by the chosen color strategy. Keep distinct semantic hues clearly separated (e.g., `≥ 15°` OKLCH hue separation between primary accent and danger/status hues).
- **Borders and shadows.** Use borders to separate content and shadows to show elevation. When a boundary identifies a control, ensure 3:1 contrast and preserve it in high contrast mode. On web, test a transparent border under a shadow-only ring in forced colors.
- **Platform chrome & micro-surfaces:** Theme focus rings, selection highlights, carets, scrollbars, and underline offsets harmoniously (on web: `color-scheme`, `::selection`, `caret-color`) rather than leaving clashing unstyled defaults.
- **Independent light/dark calibration.** Tune each theme's saturation and surface steps independently. Verify text, controls and state cues against actual composited backgrounds using the [accessibility gates](accessibility-and-ergonomics.md). Suppress color transitions if a live theme switch smears surfaces or loses contrast.

---

## 6. Interaction States

Compare resting, focused, pressed, selected, pending and disabled states side by side. Keep labels, alignment and hit areas stable. Verify the current state is understandable in a still frame. For behavior, gestures or transitions, use [Interaction & Motion](interaction-and-motion.md).

---

## 7. Content & UX Copy

- **User perspective, active voice, consistent vocabulary:** Name actions by what happens (*"Save changes"*, *"Archive project"* — never vague *"Submit"*, *"OK"*, *"Yes"*). Keep one term across triggers, dialogs, and toasts (*"Publish"* → *"Published"*).
- **Ban AI marketing fluff & design-jargon leakage:** Avoid hollow hype words (*"seamless"*, *"effortless"*, *"supercharge"*, *"unleash"*, *"game-changing"*) and LLM rhetorical tics (*"It's not X, it's Y"*, *"No X. No Y. Just Z."*). State what the feature literally does with concrete nouns and active verbs. Never leak design meta-vocabulary (*"hierarchy"*, *"focal point"*, *"progressive disclosure"*, *"cognitive load"*) into user-facing UI copy.
- **Casing consistency:** Follow the product's capitalization policy consistently per element type (default to sentence case if none exists; never mix *"Save Changes"* beside *"Discard changes"*).
- **Toggles describe the ON state:** Avoid double negatives (*"Send read receipts"*, not *"Don't send read receipts"*).
- **Actionable errors:** Place inline beside the failing field; state what happened and how to fix it plainly — no blame, no *"Oops!"*, no dead-end *"Something went wrong."*
- **Undo beats modal confirmation** for frequent reversible actions (*"Archived · Undo"*). Reserve confirmation dialogs for irreversible or high-blast-radius actions, naming the exact object and consequence (*"Delete 'Q3 Ledger'?"* with `Delete ledger` / `Cancel`).
- **Forward-pointing empty states:** Orient the user (what belongs here) and offer one concrete action (or *"Clear filters"* for filtered empties). Never hide persistent instructions inside an empty state.

# Experience Architecture, Direction & Exploration

Use this reference during **Idea Exploration**, **Greenfield**, **Substantive Redesign**, and **new `Scoped` workflows** to resolve user journeys, app shell topology, competing directions, and anti-cliché grounding *before* styling screens.

---

## 1. Design the Experience Before Decorating the Interface

Resolve experience architecture before choosing palettes, fonts, or borders:

1. **Primary user outcome (anti-CRUD-mirror):** Design around **human decisions and verbs, not database tables or API endpoints**. Functionality-first apps often mirror the backend (one route per table, one input per column, modal ping-pong for every edit). Collapse fragmented steps into calm, context-preserving workspaces (inline editing, master-detail splits, slide-over drawers, direct manipulation, optimistic feedback with undo) and default whatever the system already knows instead of interrogating the user.
2. **End-to-end journey grace & progressive disclosure:** Design the full human arc — entry, core task, error recovery, and completion — rather than isolated screens. Keep complexity calm via sensible defaults, clear signposting, and progressive disclosure (showing rare controls or deep details only when needed) so the next right action feels obvious.
3. **Three-scale reality check (break the "Goldilocks demo" trap):** Never design solely for 6 tidy items with short titles. Design explicitly for three extremes:
   - *Day 1 (`0` items / first-run):* Orient clearly, state value in one plain sentence, and offer an effortless first action or starter template.
   - *Everyday (`5–15` messy real items):* Long names, missing optional fields/avatars, mixed statuses, narrow viewports — zero ragged alignment or cramped buttons.
   - *Scale (`100+` items / expert flow):* Instant search/filter/sort, keyboard fluency, bulk actions, and optimistic updates with rollback on error rather than spinners on every click.
4. **Workflow simplification:** Can steps be removed, combined, defaulted intelligently, or made inline instead of hidden behind modals or extra screens? Often the highest-craft decision is *deleting a step*, not restyling it.
5. **Earned human delight (restraint without sterility):** Restraint strips noise; it does not mean cold, joyless software. Earn pleasure by anticipating what the human needs next, showing consequences *before* the click (live counts, previews), eliminating subtle paper-cuts, pairing crisp tactile feedback with human copy, and crafting moments of clarity and completion — never gimmicky ornamentation or slow animations that delay everyday work.
6. **Information architecture & grouping:** Group by user mental model and task sequence, not database schema or org chart. Put identifying info and primary state at the leading/top edge; put secondary metadata and overflow actions at the trailing edge.
7. **State completeness upfront:** Design **default, hover, focus-visible, pressed, selected, disabled, loading, empty, error, partial-data, and overflow/long-text** states as part of the concept, never as an afterthought.
8. **Orthogonal lifecycle and exception states:** Alert, conflict, or warning badges must *augment* rather than replace an entity's underlying operational status (e.g., show both `Berthed` and `Overlap` simultaneously so operators keep baseline context while triaging errors).

### Whole-App Architecture, Navigation Topology & Cross-Screen Journeys
Every screen lives inside a connected application with entry points, sibling destinations, and return paths:

- **Choose navigation topology deliberately (never dump everything into one sidebar):** Separate navigation by mental model, hierarchy, frequency, and host platform norms (load [platform-idioms.md](platform-idioms.md) for native mobile/desktop shells):
  - *Global primary navigation:* Top bar for `3–5` peer destinations or wide content-first tools; collapsible left sidebar/rail for deep multi-section workspaces, project switching, or `6+` persistent areas; thumb-reachable bottom tab bar + navigation stack on mobile; native menu bars/window chrome on desktop where expected.
  - *Account & utility navigation:* Keep profile, workspace switcher, billing, settings, notifications, and help in a quiet utility zone (e.g., top-right cluster or sidebar footer) rather than competing with core workflow links.
  - *Contextual / in-content navigation:* Keep sub-views, section tabs, filters, view switchers, and drill-down anchors *inside* the content area where they apply instead of bloating global shell chrome.
  - *Wayfinding & cross-cutting jumps:* Keep current location unmistakable, preserve scroll/filter state across back/breadcrumb transitions, and offer quick-jump/search when scale warrants it.
- **Minimize cross-screen click tax:** Trace full multi-screen journeys (entry → transitions → completion → return). Eliminate needless route hops and modal ping-pong via master-detail splits, slide-over drawers, inline edits, and pre-filled transitions.

---

## 2. Competing Directions & Visual Variant Spikes

For `Idea Exploration`, `Greenfield`, `Substantive Redesign`, and `Scoped` work with genuine structural trade-offs:

- Compare **2–3 materially distinct directions** — never color swaps on the same wireframe.
- Differ meaningfully on **at least two structural axes**: application shell & navigation topology, information hierarchy, interaction model (e.g., inline master-detail vs. step-by-step flow vs. canvas/command-first), information density, or visual grammar.
- **Mandatory Challenger:** Include at least one direction questioning category habit (e.g., challenging a 3-column dashboard card grid with a scannable queue + slide-over detail drawer, or challenging a hero banner with a live interactive proof).
- Evaluate each alternative honestly on **task efficiency, learnability, accessibility, scalability to realistic data, maintenance cost, and brand fit**.

### Propose-vs-Build Posture
- **Idea Exploration / explicit redesign proposals:** Present the 2–3 directions with trade-offs and **stop for human alignment** before implementing.
- **Authorized build / prototype requests:** Pause to ask only if ambiguity creates high rework risk; otherwise converge on the strongest direction (stating reversible assumptions clearly) and proceed to implementation.

### Disposable Visual Variant Spikes (Seeing Beats Guessing)
When layout density, hierarchy, or feel on a **high-leverage, structurally ambiguous surface** is hard to judge in prose and a runnable preview exists:

- Offer or build **2–3 lightweight, disposable visual variants** side-by-side (e.g., an isolated dev preview route, a temporary switcher, or standalone HTML sketches using project tokens and realistic mock data — without wiring production backend mutations).
- Render and compare visually across target sizes, or let the human click through them.
- **Converge & clean up:** Pick a winner — or **hybridize** the best interaction mechanic from one variant with the cleaner layout of another — then **delete all throwaway variant routes, toggles, and sketch files** before finalizing production code.
- *Proportionality:* Never build coded variant spikes for `Micro` edits, obvious fixes, or straightforward screens with clear structure.

---

## 3. Multi-Pass Convergent Iteration (Never One-Shot High-Leverage UI)

On `Systemic` and new-surface/high-stakes `Scoped` builds (bounded refinements or small brownfield edits can verify directly in a single pass), iterate through three lenses rather than shipping the first render:

1. **Pass 1 — Structure, Flow & Real Data:** Establish IA, app shell, primary journey, and realistic content scale.
2. **Pass 2 — Reduction, Hierarchy & Realism:** Render and critique as a first-time user:
   - Run a *squint test* and *text-mask test* (imagine words blurred — does structure alone communicate identity, emphasis, grouping, and progression?).
   - Ask: **"What can be deleted, combined, flattened, or progressively disclosed to make this calmer and more intuitive?"** (Cut redundant cards, nested borders, filler subtitles, and low-value chrome.)
   - Stress with messy real-world content lengths, three-scale counts (`0`, `5–15` messy everyday, `100+` items), and narrow/scaled layouts (`390px`, `320px`, `200%` text resize).
3. **Pass 3 — Tactile Craft, Edge States & Earned Delight:** Refine keyboard flow and focus restoration, hover/pressed/disabled/loading/empty/error/undo states, copy clarity, optical alignment, and purposeful micro-feedback — then run the isolated independent critique ([review-and-verification.md](review-and-verification.md)).

**Stopping rule:** Stop once hard gates pass, hierarchy and journeys feel cohesive, and remaining edits are subjective micro-oscillations. Keep internal self-critique quiet in your final response unless the user asked for a review or rationale.

---

## 4. Double-Sided Anti-Cliché Calibration

Good taste resists **both** generic AI defaults and trendy "anti-AI" costumes. Neither cluster is a blanket ban — any device is valid when the brief, domain, or task genuinely earns it — but reaching for either when an axis is free signals unexamined defaults.

### Cluster A — Generic AI Defaults to Question
- Uniform equal-size card grids (`icon + title + 2-line blurb`) regardless of content; nested cards inside cards.
- Hero-metric boilerplate (giant number + tiny muted label + decorative sparkline + colored accent bar).
- Indiscriminate pill status badges on every row; decorative left-edge colored accent stripes on rounded boxes.
- Unmotivated purple/indigo gradients, glowing halos, gratuitous glassmorphism, and identical soft shadows on every box.
- Emoji or Unicode symbols substituting for a coherent icon system.
- Oversized marketing display headings dropped into utilitarian `Operate` tools.
- Generic placeholder copy (*"Streamline your workflow"*, *"Unlock insights"*, *"Lorem ipsum"*).

### Cluster B — Anti-AI Costumes to Question
- Reflexive warm cream (`#F4F1EA`) + high-contrast editorial serif + terracotta/vermilion accent applied to unrelated subjects just to look "non-AI."
- Forced pitch-black background + acid-green/neon accent regardless of ambient lighting.
- Gratuitous broadsheet hairlines, `0px` radius, and tracked ALL-CAPS eyebrow labels (`01 / OVERVIEW — ...`) above non-editorial sections.
- Hard zero-blur offset shadows (`4px 4px 0 #000`) used outside a coherent brutalist/graphic identity.
- Performative asymmetry, exaggerated empty whitespace in dense expert tools, or appended `→` arrows on every button/link.

### Grounding Test (Specific Reference Over Vague Adjectives)
Vague adjectives (*"modern, clean, sleek, trustworthy, premium"*) collapse toward generic averages. Ground choices in:
1. **Physical usage scene:** Who uses this, on what device, under what ambient light, for how long per day? (Let this drive light/dark defaults and density, never category habit.)
2. **Concrete conceptual reference:** Name a specific real-world material, publication, instrument, or craft tradition that naturally implies both what belongs and what does *not*.
3. **Negative constraints:** State 3–5 concrete things this product deliberately omits.

---

## 5. Pre-Build Direction Contract (Internal Planning Only)

For `Scoped` or `Systemic` work with open visual/UX choices, write a concise (~150-word) Direction Contract in your **internal planning/reasoning** (do **not** write a scratch markdown file to the repository) **before** coding:

- **Thesis:** Core job, structural point of view, and which category cliché it refuses.
- **Usage Scene, Platform & Surface Mode:** Who, where, target platform, light/dark rationale, and `Operate` / `Read` / `Persuade` / `Experience`.
- **App Shell, First Viewport & Hierarchy:** Navigation topology (global vs. utility vs. in-content), exact focal point, reading order, and primary action placement.
- **Interaction & State Grammar:** Key user flows, keyboard/focus model, motion budget, and critical states (empty/error/loading).
- **Visual Grammar & Negative Constraints:** Color strategy (*Restrained*, *Committed*, *Full Palette*, or *Drenched* — defined in [visual-and-interaction-craft.md](visual-and-interaction-craft.md)), type roles, surface/elevation rules, and explicit "don'ts."
- **Verification Plan:** Target sizes/viewports, scaling, themes, interactive states, and checks to run after building.

> **Leakage rule:** Never write Direction Contract prose as a stray file in the repository, and never embed it in shipped source comments, `data-*` attributes, DOM text, or production bundles.

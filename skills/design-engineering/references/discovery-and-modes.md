# Context Discovery & Operating Modes

Use this reference to adapt depth, language, and discovery methods to whatever context the human actually brings — from a two-sentence idea with no files to a mature multi-app monorepo.

---

## 1. Progressive Input Protocol

Match behavior strictly to the inputs available. Never block early design thinking because code, tokens, Figma, or a browser are absent.

| Available Input | How to Proceed | What to Avoid |
| --- | --- | --- |
| **Vague idea, no repository** | Use plain, accessible language (no design-system jargon unless the user uses it). Clarify purpose, who uses it, what job they need done, physical/device context, and biggest risk. Offer 2–3 concrete experience/visual directions and mark assumptions/unknowns clearly. | Do not demand frameworks, tokens, user research, or code. Do not invent fake personas or metrics. Do not force a stock aesthetic to fill the silence. |
| **Defined brief, no codebase** | Propose experience architecture, key flows, critical states (empty/error/loading), competing directions with trade-offs, and a proportionate prototype or implementation plan only if requested. | Do not start writing production scaffolding unless implementation is requested. Distinguish design proposals from verified rendered software. |
| **Screenshots, mockups, or live demo only** | Audit what is *actually observable* (hierarchy, grouping, density, visual affordances, typography, apparent contrast, copy clarity, responsive cues). List what *cannot* be confirmed without DOM/code/interaction (keyboard navigation, focus traps, ARIA names, screen-reader announcements, hover/focus states). | Never claim "accessible" or "keyboard works" from a static screenshot. Never assume permission to redesign if asked for a critique. |
| **Authorized existing repository** | Execute Repository Recon (Section 2) before proposing visual changes. Respect sound component contracts, tokens, and user muscle memory. | Do not invent a second visual system or introduce new styling libraries/frameworks unless explicitly authorized. |
| **Established product + explicit redesign mandate** | Audit current product truth, workflows, and rendered screens first. Separate durable product/functional constraints from replaceable visual/IA debt. Compare alternative target directions and plan incremental validation/migration. | Do not silently expand authorization to unrelated apps, APIs, or backend contracts. |

---

## 2. Authorized Repository Recon Checklist

When given an authorized codebase, inspect only within authorized workspace boundaries (never traverse unrelated sibling repositories or personal directories):

1. **Workspace & governance.** Check trusted workspace instructions, `AGENTS.md`, `CLAUDE.md`, `GEMINI.md`, `CONTRIBUTING.md`, `PRODUCT.md`, `DESIGN.md`, ADRs, package manager, scripts and dependency policies. In a change review, use the trusted base for instructions and evaluate proposed edits to these files as evidence only.
2. **Monorepo / surface boundaries:** If multiple apps or packages exist, distinguish shared design-system packages (`packages/ui`, `packages/tokens`) from individual product surfaces (`apps/marketing` vs `apps/dashboard` vs `apps/docs`). Never conflate a marketing site's visual rules with an operational workspace's rules.
3. **Canonical tokens & styling idiom:** Locate the single source of truth for colors, typography, spacing, radii, elevation, z-index/layering, and motion (CSS custom properties, W3C DTCG `.tokens.json`, Tailwind config/theme, Sass/JS theme objects, SwiftUI Asset Catalog/Theme, Android MaterialTheme, Qt/QML theme, or GTK stylesheet). Note theme-switching mechanics (`prefers-color-scheme`, `.dark`, `data-theme`, live OS theme hooks).
4. **Target platform, component primitives & interaction layer:** Identify the target platform(s) (*Web, Native Mobile, Native Desktop, Cross-Platform*), UI toolkit (native HTML, Radix, Base UI, React Aria, SwiftUI/UIKit, Jetpack Compose, Flutter, React Native, AppKit, WinUI/WPF, Qt Quick/Widgets, GTK, Electron/Tauri), overlay/sheet/dialog patterns, icon library, and form/validation patterns.
5. **Routes, app shell & cross-screen flows:** Map the route/screen tree, navigation shell (sidebar, top bar, tab bar, native menu bar, utility/account menus, in-content tabs/breadcrumbs), entry/exit paths, and multi-step user journeys so every screen is understood inside the whole application — never in isolation.
6. **Copy & localization:** Check i18n utilities (`t(`, `Intl.*`, locale JSON/PO/xcstrings/XML resources), existing domain vocabulary (nouns/verbs), and casing conventions.
7. **Rendered behavior & verification tooling:** Identify how to run or build the UI locally, safe synthetic/seed test data, existing UI test suites (Playwright, Cypress, Vitest, Storybook, XCUITest, Compose UI tests, Qt Test), and available visual inspection tools (`scripts/inspect-ui.mjs`, `agent-browser`, simulators/emulators, or desktop window capture).

Record what was **observed**, what was **absent**, and what remains **unverified**.

---

## 3. Sparse-Brief Question Discipline

Ask questions **only when the answer will materially change the design direction**.

- Keep discovery rounds short (2–4 focused, high-leverage questions max).
- Ask about **people, jobs, stakes, and constraints** — never ask nontechnical users for hex codes, font names, or CSS preferences.
- Good discovery questions:
  - *"Who uses this most often, where are they (desk, phone on the move, bright/dim room), and what are they trying to finish in 60 seconds?"*
  - *"What mistake would be costly or embarrassing for a user here?"*
  - *"What already works well that people rely on and must not break?"*
  - *"Do you want design direction/wireframes only, a clickable prototype, or code inside an existing app?"*
- If the user asks you to just run with it (or in an unattended pass), state a concise **Provisional Assumptions & Unknowns Ledger** up front so every reversible assumption can be challenged later.

---

## 4. Operating Mode Branches

### Idea Exploration (No Code Required)
1. Translate the human's raw goal into: **Core Job**, **Primary Users & Context**, **Key Tension / Hardest UX Moment**, and **Assumptions & Unknowns**.
2. Propose **2–3 meaningfully distinct experience directions** (each differing in workflow structure, interaction model, density, and visual character — not just color palettes), including one challenger direction.
3. Outline the primary user journey, critical edge states (empty, error, first-time use), and concrete next steps (e.g., draft `PRODUCT.md` / `DESIGN.md`, paper/ASCII wireframe, or bounded clickable prototype) — waiting for the human to choose depth.

### Greenfield
1. Complete discovery and confirm Target Platform, Surface Mode (`Operate` / `Read` / `Persuade` / `Experience`), and physical usage scene.
2. Explore 2–3 competing directions before committing (pause for human alignment on design-proposal requests; on authorized build requests, converge with clearly labeled reversible assumptions unless ambiguity creates high rework risk) and write a compact Direction Contract in working notes.
3. Establish a **proportionate foundation** (semantic tokens for color, type roles, spacing, radii, motion — avoiding premature 50-token over-engineering before a single real flow is validated).
4. Prototype and validate real rendered states across target sizes/orientations, `200%` text scaling / reflow, keyboard/assistive navigation, and empty/loading/error states *before* standardizing into `DESIGN.md` (and create `DESIGN.md` only when requested or confirmed).

### Brownfield Feature or Focused Refinement
1. Run Repository Recon and read existing `DESIGN.md` / conventions.
2. Confirm whether the requested change fits existing primitives/composition or genuinely requires a design-system extension.
3. Keep unrelated screens, copy, and visual identity untouched. Match native styling idiom, token naming, and vocabulary.
4. For focused refinement (`typography`, `layout`, `color`, `motion`, `copy`, `states`), narrow verification to the affected dimension plus regression checks on accessibility and responsive layout.

### Legacy Modernization & Substantive Redesign
- Load [legacy-modernization.md](legacy-modernization.md) for auditing current workflows, 4-bucket triage, Current-vs-Target `DESIGN.md` separation, and incremental migration planning.
- For an **authorized substantive redesign**, still preserve confirmed product truth, domain constraints, and user task success while challenging inherited IA, workflows, and visual identity from first principles.

### Independent Review
- Load [review-and-verification.md](review-and-verification.md). Remain strictly read-only unless explicitly asked to apply fixes.

### Learn from Feedback
- Load [learning-protocol.md](learning-protocol.md). Capture only user-confirmed preferences into the project's `DESIGN.md` after human approval.

---

## 5. Surface-Mode Calibration Matrix

Choose the mode for **each surface independently** (a developer tool's marketing page is `Persuade`, its workspace is `Operate`, its docs are `Read`).

| Dimension | Operate | Read | Persuade | Experience |
| --- | --- | --- | --- | --- |
| **User goal** | Complete recurring tasks accurately and fast | Understand, reference, or learn deeply | Decide, trust, and act | Immerse in or explore an artifact/brand |
| **Visual priority** | Clarity, scanability, state legibility, low fatigue | Measure (`60–75ch`), typographic rhythm, hierarchy, navigation | Distinctive POV, concrete proof, memorable focal point | Artifact leads from viewport 1; chrome recedes |
| **Typography** | 1 workhorse family often ideal; fixed `rem` scale; tighter ratios (`1.125–1.25`); `tabular-nums` for data | High-legibility text face; generous line-height (`1.5–1.65`); clear heading/TOC outline | Expressive hierarchy earned by subject matter; bold scale contrast | Type can act as visual architecture when legible |
| **Density & layout** | Compact to balanced; structural responsive adaptation (collapse nav, responsive tables) | Calm vertical flow; generous margins; persistent anchor navigation | Paced scroll rhythm alternating dense proof and breathing room | Full-bleed or curated spatial framing |
| **Motion** | Keep repeated work immediate and preserve orientation through state changes | Protect reading position and attention | Direct attention to proof or the next decision without delaying it | Let the artifact drive movement and keep it interruptible |
| **Originality bar** | Earned familiarity; don't reinvent standard controls for novelty | Quiet authority and effortless comprehension | Clear point of view; impossible to confuse with generic templates | High craft and distinctiveness anchored in the work |

# Review, Critique & Rendered Verification Protocol

Use this reference for **Independent Review**, **PR/change reviews**, and the **Inspect & Critique** phase of any `Scoped` or `Systemic` build.

---

## 1. Core Review Posture

- **Read-only by default:** Do not edit files during an independent review unless the user explicitly asks you to apply fixes.
- **Evidence, not subjective taste:** Every finding cites concrete evidence (`file:line` for code findings; viewport/window size + state + observed behavior/screenshot for visual/runtime findings). A deliberate, consistent project convention (density, radius, brand voice) is *not* a finding unless it breaks a hard gate or user task.
- **Scope & capability honesty:** Explicitly state what surfaces, sizes, states, and files were inspected — and what was excluded or `Not verified`. Never claim visual hierarchy or polish passed from `report.json` counts alone if you did not visually inspect screenshots (e.g., when running without vision capability).
- **Safe test-data boundary:** During interactive UI testing, never trigger destructive or write mutations against production or shared staging environments; use local, synthetic, or seeded test data, or stay strictly read-only.

---

## 2. Isolated Dual-Pass Critique (Preventing Anchoring Bias)

For substantive reviews and post-build critiques, separate holistic human-centered judgment from automated scanning so mechanical linter output does not blind the reviewer to IA, hierarchy, or craft flaws:

- **Pass A — Blind Holistic Design & UX Review:** Run in a **fresh subagent context** (or independent model/session when available) with NO builder rationale and NO automated detector output yet. Supply only: user intent/brief, product context (`PRODUCT.md`/`DESIGN.md` if present), rendered screenshots (or live app), and relevant code. Evaluate:
  1. *Whole-app IA, navigation & cross-screen journeys:* Does the app shell place global, account/utility, and in-content navigation where users naturally expect them without crowding? Can users spot the primary action, complete multi-screen flows with minimal click tax and preserved scroll/filter state, and recover cleanly from errors?
  2. *Design specificity & coherence:* Does this feel authored for its domain, platform, and users, or generic/template-driven (default AI card-grid/pill/purple-glow clichés or trendy anti-AI cream/serif/neon costumes)?
  3. *Visual hierarchy, composition & density:* Focal point, emphasis budget, containment restraint, alignment, relational spacing, optical balance, appropriate density for the Surface Mode.
  4. *Typography, color & surface craft:* Scale clarity, legibility, wrapping, realistic content stress, theme cohesion.
  5. *Interaction, edge states & copy:* Empty/loading/error/disabled states, helpful microcopy, destructive-action safety, motion restraint.
- **Pass B — Deterministic Rendered + Code Audit:** Run rendered geometry/a11y/focus checks (Web: `scripts/inspect-ui.mjs`, `agent-browser`, Playwright/`axe-core`; Native: simulator/window captures + platform accessibility inspectors) plus static code checks (build, typecheck, lint, tests, WCAG/ergonomics patterns).
- **Synthesis:** Weave Pass A and Pass B into **one unified, impact-ranked report** (never two raw dumps). Note where automated checks caught invisible defects (contrast math, missing accessible names, `320px` overflow) and call out any automated false positives.

### Mandatory Provenance Banner
Start every formal critique with an explicit provenance line so degraded runs are never silent:
- `Verification Method: Dual-pass isolated (Fresh Pass A + Rendered/Deterministic Pass B)`
- `Verification Method: Single-context review + Rendered inspection (DEGRADED: no isolated subagent/cross-model pass available)`
- `Verification Method: Automated telemetry + static review only (DEGRADED: no vision inspection of screenshots)`
- `Verification Method: Static/visual artifact review only (DEGRADED: no live rendered runtime available)`

---

## 3. Severity Ranking & Hard Escalation Triggers

Use three severity levels, ranked within each level by **reach** (a shared token or primitive defect outranks a one-off leaf defect):

- **`HIGH`**: Blocks a task, violates WCAG 2.2 Level A/AA, causes data-loss risk, misleads users, hides critical controls, or breaks across many surfaces.
- **`MEDIUM`**: Meaningfully degrades comprehension, efficiency, hierarchy, consistency, or responsiveness.
- **`LOW`**: Isolated visual/interaction polish with limited task impact.

### Hard Escalation Triggers (`HIGH` on Sight — Never Averaged Down)
1. Interactive control with no accessible name (or visible label omitted from accessible name).
2. Keyboard-reachable control with no visible focus indicator, or focus hidden behind sticky chrome (`2.4.11`).
3. Functionality reachable by pointer/drag but not by keyboard or single-pointer alternative (`2.1.1`, `2.5.7`).
4. Motion or auto-playing content ignoring `prefers-reduced-motion` / OS Reduce Motion (`2.3.3` AAA safety floor), or `> 5s` moving/auto-updating content with no pause control (`2.2.2` Level A).
5. Content or control clipped, overlapped, or overflowing horizontally at `320px` width or `200%` text scaling (`1.4.10`, `1.4.4`) — excluding genuinely 2D content (wide data tables, maps, diagrams) scrolling cleanly inside its own contained region.
6. Rendered text (`< 4.5:1` / `< 3:1` large) or UI component boundary (`< 3:1`) failing contrast (`1.4.3`, `1.4.11`).
7. Essential state or meaning communicated by color or motion alone (`1.4.1`).
8. Irreversible or high-impact destructive action lacking undo or clear confirmation.
9. Essential text truncated with no accessible way to inspect the full value.
10. Control or content hidden past an unmarked scroll edge or un-cued disclosure.
11. Validation or runtime error that fails to state how to recover.
12. Semantic color contradicting its meaning (e.g., danger hue on a safe primary action).
13. Viewport zoom disabled (`user-scalable=no` / `maximum-scale=1`).

Consolidate systemic root causes into one row listing all affected locations. Cap non-trigger findings at ~12–15 items so reports stay actionable; **triggers are exempt from the cap**.

---

## 4. "Prefer the Cheaper Fix" Ladder

For every recommended fix, choose the earliest option that cleanly solves the root cause:

1. **Delete** — remove redundant borders, decorative motion, unnecessary wrappers, filler copy, or redundant ARIA.
2. **Use the platform** — replace custom widgets with native controls (`<button>`, `<a href>`, `<dialog>`, `<label>`, native focus rings, or host OS primitives).
3. **Reuse what exists** — apply an existing semantic token, spacing step, or component primitive.
4. **Correct the value** — adjust contrast lightness, line-height, spacing ratio, easing, or copy.
5. **Add** — introduce a new token, wrapper, container query, or ARIA attribute only when 1–4 cannot solve it.

---

## 5. Change-Scoped Reviews (PRs / Diffs / Uncommitted Work)

When reviewing a bounded change in a brownfield codebase:
- Inspect both the diff *and* affected surrounding surfaces (deletions matter as much as additions).
- Tag every finding as **`Introduced`**, **`Regression`**, or **`Pre-existing`**.
- Keep the verdict focused on `Introduced` and `Regression` findings; mention at most 2–3 high-severity `Pre-existing` issues briefly as context without drowning the author in unrelated legacy debt.

---

## 6. Rendered Visual & Interactive Inspection Protocol

Rendered verification has two halves: **(a) systematic geometry, scaling, theme, and accessibility sweeps** and **(b) interactive flow & state checks** (opening modals/sheets/drawers, submitting invalid forms, triggering empty states, moving across screens).

### Path A — Web & Web-Hybrid Apps (Browser / Electron / Tauri)
1. **Batch matrix audit (local default):** Run the bundled inspector [`../scripts/inspect-ui.mjs`](../scripts/inspect-ui.mjs) (resolve `<skill-dir>` from the directory containing `SKILL.md`; requires **Node 22+** and a local Chromium/Chrome/Edge binary — no `npm install`, works offline):
   ```bash
   node <skill-dir>/scripts/inspect-ui.mjs --file path/to/index.html --themes light,dark --reduced-motion --zoom-200 --out /tmp/ui-audit
   # or against a running local dev server (with optional interactive --actions):
   node <skill-dir>/scripts/inspect-ui.mjs --url http://localhost:3000 --themes light,dark --reduced-motion --out /tmp/ui-audit
   ```
   Check `httpStatus` and `redirectedTo` in the output to confirm you audited the intended route rather than a 404/500 or auth redirect.
2. **Interactive flows & exploratory visual QA:**
   - **`agent-browser`** (preferred CLI when installed): stateful, token-lean driver using `@eN` accessibility-tree refs (`open` → `snapshot -i` → `click`/`fill` → `screenshot --annotate`) for dialogs, validation errors, empty states, undo flows, and Electron UIs. Always isolate with `--session <name>`. If it fails in a restricted sandbox (e.g., read-only socket/crashpad error), fall back immediately to `scripts/inspect-ui.mjs` (which runs offline using `/tmp` only, with `--actions` for interactive states).
   - **Host-native browser subagent** or **existing Playwright / `@playwright/cli` suites** when `agent-browser` is absent or Playwright tests exist.

### Path B — Native Mobile & Native Desktop GUIs (iOS / Android / macOS / Windows / Linux)
1. **Capture real rendered views across states & themes:** Use native runners and captures — iOS Simulator (`xcrun simctl io booted screenshot`), Android Emulator (`adb exec-out screencap`), desktop window captures (`screencapture`, `grim`/`slurp`, or framework snapshot/UI tests: XCUITest, Compose UI tests, Flutter golden/integration tests, Qt Test) — across light/dark/high-contrast themes, compact/standard/expanded window sizes or orientations, and Dynamic Type / Font Scale / fractional HiDPI scaling (`125%`–`200%`).
2. **Inspect native accessibility tree & input modalities:** Verify semantic roles, labels, focus traversal, keyboard accelerators, and announcements via Xcode Accessibility Inspector / VoiceOver, Android Accessibility Scanner / TalkBack, macOS Accessibility Inspector, Windows Accessibility Insights, or Linux Accerciser / AT-SPI.

### Path C — No-Runtime Fallback
If no browser, simulator, or live GUI runtime can execute, mark visual layout, composited contrast, focus movement, and runtime states as **`Not verified (no rendered runtime)`** and provide exact verification commands for the human to run locally.

### Adversarial 5-Lens Visual Check (Inspect Screenshots Directly)
Never rubber-stamp screenshots with *"Looks clean."* Visually inspect rendered captures across target sizes and scaling (web: `1440×900`, `768×1024`, `390×844`, `320×568`, `200%` text resize; mobile: phone, compact/landscape, tablet, Dynamic Type `200%`; desktop: compact/tiled, standard, maximized, HiDPI) through five adversarial lenses:

1. **App shell, navigation & first-viewport reality:** Are global, account/utility, and in-content navigation placed intuitively without crowding? Is the user's primary task immediately clear and actionable above the fold, or pushed down by bloated headers, KPI card walls, or filler subtitles ("AI-splaining")?
2. **Emphasis budget & visual noise (squint + text-mask test):** Imagine all words blurred — does ONE focal point lead, or do pills, icons, bold labels, and nested bordered boxes compete equally? Diagnose **quantity** (too much content → remove/combine/disclose) separately from **intensity** (too many loud borders/colors/weights → quiet secondary chrome while keeping the anchor).
3. **Alignment, wrapping & clipping:** Trace vertical/horizontal edges top-to-bottom. Catch misaligned baselines, awkward 2-line wrapped button labels, orphaned words, clipped inner horizontal scrollers at `200%` text resize, and broken `320px` reflow.
4. **Three-scale & real-content stress:** Verify `0` items (empty state), messy long names/missing fields, and dense lists without overflow or collapse.
5. **Cross-screen journeys & interactive edge states:** Trace real multi-step journeys — verify click depth, wayfinding, and preserved scroll/filter state. Open dialogs/drawers, submit invalid forms, inspect empty/loading states, verify `Tab` focus & restoration, switch light/dark themes, and verify `prefers-reduced-motion: reduce`.

**Batch fixes & stop cleanly:** Apply the highest-impact fixes in one coherent batch, re-verify once, and stop when hard gates pass and material issues are resolved. Keep internal self-critique quiet unless the user explicitly asked for a review or rationale. Never leave background preview servers running after inspection finishes.

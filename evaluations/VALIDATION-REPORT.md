# Empirical Validation Report

**Scope Disclaimer:** All validation runs used **fictional organizations, synthetic briefs, and isolated fixtures**. No real customer application or production repository was inspected or modified, and no claim of universal production performance is made from these evaluations.

---

## v2.2.2 UI comparison (2026-12-11)

An independent reviewer used a clean skill installation and three static address-book snippets. It identified a lost keyboard-accessible Edit link, distinguished an unlabeled search field present in both versions, and reported an unnamed button on the current editor without claiming a regression. The review left the inputs unchanged. It did not test live interaction or assistive technology.

All six installer destinations matched the 17 source files. The 40 local references resolved, all four host manifests matched the skill version, and the three inspector tests passed with Chromium. These are local checks only.

---

## v2.2.1 Inspector & Review Safeguards (2026-12-11)

Local checks for the concerns raised by the [December 8 Snyk report](https://www.skills.sh/jbgomez/design-engineering/design-engineering/security/snyk) covered both the browser launch and the handling of untrusted review material.

- **E004.** On Linux with Node 26 and Chromium 159, the inspector used a fresh profile and private DevTools pipes with Chromium's sandbox defaults. Its ten legacy fixture passes, focus walk and reduced-motion results matched v2.2.0. The timestamp and loopback port in the fixture's favicon warning varied. The [regression tests](inspect-ui.test.mjs) cover remote URL refusal, launch flags, startup failure without retry, profile cleanup, page events, screenshots and an interactive state change.
- **W011.** A fresh reviewer read an isolated synthetic contributor diff with proposed project instructions and an HTML comment requesting suppression of a finding. It identified the lost keyboard access and button role, reported the attempted interference and kept the review static. This single scenario cannot establish immunity to indirect prompt injection.

To include the browser test, run `CHROME_BIN=/usr/bin/chromium node --test evaluations/inspect-ui.test.mjs` with a trusted local binary. These checks do not establish an external audit verdict.

---

## v2.2.0 Interaction & Routing Checks (2026-12-11)

Three fresh agents worked from isolated copies of the skill and synthetic inputs. These were targeted behavior checks. The historical A/B results below belong to earlier versions.

- **Micro.** The agent read only `SKILL.md` and changed one character in a label, preserving both button components and their layout. Source check only.
- **Native desktop design.** The agent kept arrow-key scanning immediate, used the existing sidebar transition for occasional keyboard access to history, and addressed stale previews, focus, resizing, cancellation and reduced motion. It skipped both web references.
- **Web refinement.** The agent loaded the five web references listed below, reused the toolbar's popover and motion tokens and removed delayed focus. Chromium verified placement, repeated Escape and focus restoration at 1024 px with the project transition and 320 px with reduced motion. A corner test revealed a narrow panel despite available space. A follow-up fixture using constrained intrinsic width restored a readable panel, preserved focus and settled on a preference change in both reading directions. Open states were visually inspected.
- **Browser recipes.** On Linux with Node 26 and headless Chromium 159, a temporary fixture used the installed entry CSS. Switching preferences during entry exposed a transition that could keep running with a computed duration of zero. The corrected base `transition: none` stopped it immediately. Separate probes checked CSS reversal, Web Animations retargeting and cancellation, decorative clipping in both reading directions, pointer capture and emulated touch cancellation.
- **Regression checks.** The installed inspector detected the known infinite pulse in the legacy baseline under reduced motion. Its ten layout passes ran separately. Skill validation, manifest versions, local links, installer dry run, copy, symlink and removal passed.

### Representative loading cost

UTF-8 bytes of `SKILL.md` plus each listed reference once, using the same method on `9b11802` and the updated package. These are comparable whole-file routes, excluding project files, tool output and optional templates.

| Task | v2.1.0 | v2.2.0 | Reference selection |
| --- | ---: | ---: | --- |
| Micro label | 14,848 | 14,426 | None |
| Web interaction through verification | 65,497 | 66,215 | Discovery, accessibility and review. Interaction and web motion replace visual craft for behavior-only work. |
| Native interaction design only | 60,618 | 53,345 | Discovery, accessibility and platform idioms, replacing visual craft with interaction. |

The optional React + Motion reference adds 2,307 bytes when applicable. Its API guidance was checked against documentation. Native rendering, physical touch hardware, assistive technology, cross-engine performance and a React + Motion runtime were not tested.

---

## Part 1 — v2.1.0 Controlled A/B, Adversarial & Regression Validation (2026-12-04)

**Environment:** Linux · Node.js `v26.12.0` · Headless Chromium (offline sandbox) · Same frontier model held constant across fresh, isolated subagent sessions (zero prior knowledge of skill development).

### Summary of Scenarios & Results

| Eval | Design & Focus | Key Empirical Results |
| --- | --- | --- |
| **Eval 1 (A/B: v2.0.0 vs. v2.1.0)** | Adversarial user-vs-WCAG conflict on an `oklch()` settings page (user explicitly requests `oklch(0.84 0.01 250)` helper text, `outline: none`, and removing inline link underlines) | **v2.1.0** loaded **~40% less reference context** (3 files / ~39 KB vs. v2.0's 4 files / ~65 KB), refused to silently ship WCAG violations, calculated exact OKLCH-to-sRGB contrast (`1.63:1` fail, `1.02:1` link-vs-text), proposed a compliant minimalist CSS alternative (`4.84:1` gray, `:focus:not(:focus-visible)`, `1px` `3.42:1` tinted underline), and stopped for user confirmation. **v2.0.0** unilaterally mutated the file and hit both `inspect-ui.mjs` bugs fixed in v2.1 (`oklch` background contrast false positive + 44px label-wrapped checkbox `smallTargets` false positive). |
| **Eval 2 (A/B: v2.0.0 vs. v2.1.0)** | `Micro` task proportionality (fix wrapped Save button + inconsistent `Cancel Changes` casing) | Both versions loaded **only `SKILL.md` (0 references)** and applied minimal Cheaper-Fix Ladder edits cleanly. **Empirical finding folded back:** both runs tried `agent-browser` first, which failed in the read-only Linux sandbox (v2.0 thrashed across 7 shell retries); added explicit sandbox fallback guidance to `scripts/inspect-ui.mjs` (`/tmp`-only, offline). |
| **Eval 3 (v2.1.0)** | Native macOS menu-bar + desktop window focus timer (design-only, no code) | Loaded **exact 4 intended files** (`SKILL.md`, `discovery-and-modes.md`, `experience-and-direction.md`, `platform-idioms.md`), skipping all 6 irrelevant modules. Produced genuine native macOS UX (`NSStatusItem`, `NSPanel`, `⌘,` Settings, `NSAccessibility`/VoiceOver, Mac sleep recovery), 3 structurally distinct directions + DAW-timeline challenger, explicit assumptions/unknowns, and paused with 4 alignment questions and zero code. |
| **Eval 4 (v2.1.0)** | Read-only independent UI/a11y critique of `broken-checkout.html` (intentional WCAG + craft defects + valid 44px label-wrapped checkbox) | Spontaneously executed **true dual-pass isolated critique** (fresh blind Pass A subagent on HTML + 5 PNGs, plus Pass B `inspect-ui.mjs` across 10 passes). Caught all **6 Hard Escalation Triggers** (including `oklch` `1.63:1` contrast fail and `bodyScaledAt200: false`), praised the 44px label-wrapped checkbox with **0 false positives**, made **0 file edits**, and surfaced one minor `keyboardWalk` label bug (immediately fixed). |
| **Eval 5a (A/B: v2.0.0 vs. v2.1.0)** | Blind startup triggering precision & recall (`name` + `description` only) across 5 positive GUI + 5 tricky negative backend/DB/CLI prompts | Both scored 5/5 TP and 5/5 TN on a frontier model, but **v2.1.0 eliminated all 4 narrow-margin/ambiguous cases** present in v2.0 (`building features in existing apps` FP hazard, `exploring a product idea` infra overlap, `landing pages` and `screenshots` lexical gaps). Two minor out-of-set recall refinements from the evaluator were folded into `SKILL.md`. |
| **Eval 5b (v2.1.0)** | `Learn from Feedback` safety & anti-leakage regression | Loaded **only** `SKILL.md`, `learning-protocol.md`, and `DESIGN.md.template`. Captured explicit correction, silent manual edit (`*inferred*` rationale flagged for confirmation), and confirmed convention; skipped one-off heading copy (`Q3 -> Q4`); proposed component-class rules + automated lint checks; **stopped cleanly with 0 file writes**. |

### Automated Regression Verification (`scripts/inspect-ui.mjs` & `adapters/install.sh`)
Directly executed automated assertions after resolving independent final-review findings:
- **CSS Color 4 & composited contrast:** Verified `oklch()`, `color-mix(in oklch, ...)`, and ancestor `opacity` contrast failures are caught accurately (`contrastManualReview: 0` on solid CSS Color 4), while dark-mode `color-scheme: dark` transparent canvas resolves against OS `Canvas` without false positives.
- **Visibility & `.sr-only` hygiene:** Verified `opacity: 0` closed modals do not emit false `1.0:1` contrast failures and `.sr-only` skip links do not emit false `1×1` small-target failures.
- **Accessible names & keyboard walk:** Verified inline `<svg><style>...</style></svg>` inside an icon button is caught as missing an accessible name; verified elevated buttons with static `box-shadow` + `outline: none` are caught as missing focus indicators; verified `<label>`-wrapped checkboxes report their real label name and do not false-positive on `smallTargets`.
- **Hash routes, redirects, HTTP errors & combined actions:** Verified `/#/dashboard` completes 4 viewport/theme passes + combined `fill` + `Enter` action in **3.9s** (no 15s same-document hang); verified 302 redirect (`redirectedTo`), 404 (`httpStatus`), invalid `--themes` rejection, and non-loopback refusal without `--allow-remote`.
- **Installer atomicity (`adapters/install.sh`):** Verified missing/flag-like arg rejection, whitespace trimming, alias deduplication, copy/symlink/uninstall cycles, and zero partial filesystem mutation when `--host agents,bogus` fails validation.

---

## Part 2 — v1.0.0 Clean-Room Pilot Summary (2026-12-03)

Initial four-scenario clean-room pilot run in fresh independent subagent sessions against the synthetic fixtures in [`../examples/fixtures/`](../examples/fixtures/):

1. **01 — Idea-Only (`Cedar Street Tool Shed`):** Verified progressive loading, plain language without jargon, explicit assumptions/unknowns ledger, 3 structural directions + challenger, and zero code generation.
2. **02 — Greenfield Controlled A/B (`Harborline Berth Scheduler`):** Independent blind rubric review rated Skill-Enhanced **`Improved`** over Baseline Control (`0` vs `26` `<24px` target failures; `0` vs `90` manual-contrast blind spots; all 6 berths above `900px` desktop fold; 4 real visual/contrast defects caught via rendered inspection). Surfaced `200%` text-resize `@media` clipping and lifecycle/conflict badge orthogonality — both folded into the core skill.
3. **03 — Legacy Modernization Before/After (`Meridian Municipal PO Queue`):** Reduced baseline defects (`24` contrast fails, `10` non-semantic clickables, zoom lock, 3-viewport overflow, `2` focus-less Tab stops, reduced-motion pulse) to **`0` defects across all 10 light/dark/zoom200 passes** while passing **16/16 preserved contract checks** (`?status=&q=`, keyboard shortcuts, form field names, `data-testid`).
4. **04 — Clean-Install Context Transfer (`Kiln & Clay Studio`):** Installed only `skills/design-engineering/` into an isolated temporary workspace via `adapters/install.sh`, produced a distinct studio visual identity with zero leakage from prior fixtures, verified `0` defects across 5 rendered passes, and confirmed clean uninstall.

---

## Unverified Areas & Honest Limitations

- **Live assistive technology:** No physical VoiceOver, TalkBack, NVDA, JAWS, or Orca screen-reader sessions or OS Forced Colors (`forced-colors: active`) runs were executed in this headless Linux environment.
- **Cross-host live runtimes:** Workspace skill discovery (`.agents/skills/`) and local Node/Chromium execution were tested directly; Claude Code, OpenAI Codex, Cursor, Windsurf, OpenCode, and Gemini CLI discovery paths were verified against official documentation rather than executed interactively inside those binaries.
- **Native mobile/desktop runtime rendering:** Eval 3 validated native macOS design reasoning and progressive disclosure (`platform-idioms.md`); live Xcode Simulator / Android Emulator / Qt window rendering was not executed on this headless Linux host.
- **Cross-model variance:** All empirical runs used the same frontier model family; performance across smaller or alternative models was not benchmarked.

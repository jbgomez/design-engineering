# Empirical Validation Methodology

## Design Principles
1. **Clean-room isolation:** Every test uses fictional organizations, synthetic mock data, and zero real-user repositories or credentials.
2. **No fixture contamination:** Capability-enhanced agents receive ONLY `skills/design-engineering/` (copied into an isolated workspace via `adapters/install.sh` for transfer tests) — never `examples/` or `research/`.
3. **Controlled comparison where feasible:** On Greenfield (`Scenario 2`), a Control subagent (no skill) and a Treatment subagent (with `skills/design-engineering/SKILL.md`) receive the exact same brief, model, and runtime environment in separate fresh contexts.
4. **Real rendered evidence:** Every HTML/CSS/JS deliverable is rendered in headless Chromium via `scripts/inspect-ui.mjs` across `1440×900`, `768×1024`, `390×844`, and `320×568` (plus `light`/`dark`, `prefers-reduced-motion: reduce`, and `200%` text resize where relevant), screenshots are visually inspected directly, and results are recorded in `evaluations/VALIDATION-REPORT.md`.
5. **Independent review:** An independent fresh-context reviewer evaluates rendered screenshots and code against `evaluations/rubric.md`.

## Scenarios Executed

| Scenario | Mode Tested | Isolation & Comparison Design |
| --- | --- | --- |
| **01 — Idea-Only** (`Cedar Street Tool Shed`) | Idea Exploration (text-only, no code, no browser) | Fresh subagent using only `SKILL.md` + `brief.md` |
| **02 — Greenfield A/B** (`Harborline Berth & Pilotage Scheduler`) | Greenfield (`Operate` dense workspace, light + dark) | Controlled A/B: Fresh Baseline subagent (no skill) vs. Fresh Enhanced subagent (`SKILL.md`), same model & brief |
| **03 — Legacy Modernization** (`Meridian Municipal Procurement Queue`) | Legacy Assessment & Incremental Modernization | Before/After pilot on intentionally constructed legacy fixture with documented contracts + automated contract checks |
| **04 — Context Transfer & Clean Install** (`Kiln & Clay Studio`) | Clean-install portability + contrasting `Persuade`/consumer domain | Fresh temporary workspace installed via `adapters/install.sh --target /tmp/...`, fresh subagent, visual/token leakage audit + clean uninstall test |

## Reproducing Locally
All fixture briefs live under `examples/fixtures/`. To re-run the deterministic rendered checks on any built HTML output:
```bash
node skills/design-engineering/scripts/inspect-ui.mjs \
  --file <path/to/index.html> \
  --themes light,dark \
  --reduced-motion \
  --zoom-200 \
  --out <output-dir>
```

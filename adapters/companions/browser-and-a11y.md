# Browser & Accessibility Verification Adapters

Use trusted tools with browser protections enabled. For third-party changes, follow the [review safeguards](../../skills/design-engineering/references/review-and-verification.md) before building or rendering. If no safe runtime is available, continue with static review.

---

## 1. Two-Tool Verification Model & Selection Ladder

Rather than forcing one heavy tool to do everything, pair **batch deterministic sweeps** with **stateful interactive flow checks** based on what is installed:

| Role / Priority | Mechanism | Best For | Context Footprint | Dependencies |
| --- | --- | --- | --- | --- |
| **Batch WCAG & viewport sweep (universal default)** | **Bundled zero-dependency `scripts/inspect-ui.mjs`** | One-command matrix across `1440`/`768`/`390`/`320`/`200%` text resize × `light`/`dark`, `prefers-reduced-motion`, CSS Color 4 (`oklch`/`color-mix`) & composited contrast, `<24px` target geometry, clipped inner containers, redirect/HTTP-status detection, `--actions` states, and Tab/occlusion walk | Minimal (writes PNGs + compact `report.json` to disk) | Node 22+ & any local Chromium/Chrome/Edge |
| **Interactive flows & QA (preferred CLI when installed)** | **Vercel `agent-browser`** (`agent-browser --session <id> ...`) | Clicking through modals/drawers, triggering inline form errors, empty states, Undo banners, authenticated routes, `--annotate` screenshots, cross-engine Firefox checks, and Electron UIs | Low (compact `@eN` a11y snapshots + disk PNGs; `--if-changed`) | Optional external Rust CLI (`npm i -g agent-browser`) |
| **Interactive flows (alternatives)** | **Host-native browser subagent**, **`@playwright/cli`**, or **project's existing Playwright / Vitest tests** | Live exploratory interaction when `agent-browser` isn't installed, or brownfield repos with existing Playwright / `@axe-core/playwright` suites | Low (isolated subagent or CLI pass/fail) | Built into host or already in repo |
| **Non-shell clients only** | **Playwright MCP (`@playwright/mcp`)** | Chat clients without terminal/CLI access (e.g., Claude Desktop) | Higher (streams accessibility trees into chat) | MCP config + Node |
| **Headless / text-only fallback** | **Artifact / code review only** | Idea-stage, CI without browser, or screenshot-only critiques | Zero | None (mark runtime checks `Not verified`) |

### Recommended `agent-browser` Pairing Pattern (When Installed)
Use `inspect-ui.mjs` first for the multi-viewport/theme/contrast matrix, then use `agent-browser` with a dedicated `--session` to verify real interactive states:

```bash
# 1. Allocate an isolated session (never hijack the default shared browser session)
SESSION=$(agent-browser session id --scope worktree --prefix ui-check)

# 2. Open the local app, inspect interactive refs, trigger states (drawer, validation error, empty state)
agent-browser --session "$SESSION" open http://localhost:3000
agent-browser --session "$SESSION" snapshot -i
agent-browser --session "$SESSION" click @e5
agent-browser --session "$SESSION" screenshot --annotate "$(mktemp -d)/open-drawer.png"
```

---

## 2. Using the Bundled Zero-Dependency Inspector

Set `SKILL_DIR` to a trusted installation. The inspector uses private DevTools pipes. The local preview server exposes the chosen root on loopback, so use a dedicated directory of public assets. Keep test data synthetic and output private.

```bash
# Inspect a static HTML file across 4 viewports (1440, 768, 390, 320), light + dark, reduced motion & 200% text resize
node "${SKILL_DIR:?Set SKILL_DIR}/scripts/inspect-ui.mjs" \
  --file path/to/index.html \
  --themes light,dark \
  --reduced-motion \
  --zoom-200 \
  --out "$(mktemp -d)"

# Inspect an already-running local dev server
node "${SKILL_DIR:?Set SKILL_DIR}/scripts/inspect-ui.mjs" \
  --url http://localhost:5173/dashboard \
  --out "$(mktemp -d)"
```

Open the generated PNGs (`desktop-light.png`, `mobile-light.png`, `reflow320-light.png`, etc.) directly to evaluate visual hierarchy, alignment, typography, and craft — then read `report.json` for exact contrast failures, overflow culprits, unlabeled inputs, small targets, obscured focus, and console errors.

---

## 3. Optional `@axe-core/playwright` Integration (Existing Playwright Suites)

For projects already using Playwright, adding targeted WCAG 2.2 AA scans prevents deterministic accessibility regressions:

```ts
import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

test("primary flow meets automated WCAG 2.2 AA checks", async ({ page }) => {
  await page.goto("/target-route");
  // Trigger interactive states (open modal, submit invalid form, etc.) before scanning!
  const results = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag22aa"])
    .analyze();
  expect(results.violations).toEqual([]);
});
```

> **Reminder:** `axe-core` catches ~30–50% of WCAG issues and evaluates only the DOM state rendered at the instant `.analyze()` runs. Always combine with keyboard-only walks, interactive state testing, and documented manual/screen-reader checks.

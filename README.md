# Design Engineering

A portable, platform- and stack-agnostic **UI/UX design engineering skill** ([Agent Skills specification](https://agentskills.io/specification)) for AI coding and product agents across **web, native mobile (iOS/Android), native desktop (macOS/Windows/Linux), and cross-platform GUIs**.

It guides agents from rough product ideas to greenfield prototypes, brownfield features, focused visual refinements, read-only UI/accessibility critiques, safe incremental legacy modernization, and scoped capture of human design feedback into project-local `DESIGN.md` rules.

- **No aesthetic or framework lock-in:** Grounded in user tasks, surface mode (`Operate`, `Read`, `Persuade`, `Experience`), physical usage scene, and host-platform idioms — resisting both generic AI templates (card grids, pill clutter, purple glows) and trendy anti-AI costumes.
- **Progressive disclosure.** `SKILL.md` routes by task and platform. A `Micro` edit skips supporting files unless it touches accessibility gates or native idioms.
- **No forced runtime or paid dependencies:** Plain Markdown core plus an optional local Chromium CDP visual/accessibility inspector (`scripts/inspect-ui.mjs`, Node 22+, no `npm install`) and a text-only fallback ([`FALLBACK.md`](FALLBACK.md)).
- **Three-layer separation:** Reusable design reasoning (`skills/design-engineering/`) stays strictly separate from project-owned context (`DESIGN.md` / `PRODUCT.md`) and optional host/tool adapters (`adapters/`).

---

## Installation

Install **only** `skills/design-engineering/` into your project or agent environment.

### Option 1 — Agent Skills CLI (`npx skills`)
```bash
npx skills add jbgomez/design-engineering
```

### Option 2 — Project-Local Installer Script (Zero Node Required)
Copies or symlinks only `skills/design-engineering/` into a target repository (never modifies global agent config unless explicitly targeted):

```bash
# Preview installation into .agents/skills/design-engineering
./adapters/install.sh --target /path/to/your-project --host agents --dry-run

# Install for .agents/skills/ (Antigravity, Codex, Cursor, Windsurf, OpenCode)
./adapters/install.sh --target /path/to/your-project --host agents

# Or install for multiple hosts (agents, claude, codex, cursor, windsurf, gemini, opencode, all)
./adapters/install.sh --target /path/to/your-project --host agents,claude
```

### Option 3 — Manual Copy
Copy `skills/design-engineering/` directly into your agent host's skill directory:
- **Cross-agent standard** *(Antigravity, Codex, Cursor, Windsurf, OpenCode)*: `.agents/skills/design-engineering/`
- **Claude Code**: `.claude/skills/design-engineering/`
- **OpenAI Codex**: `.codex/skills/design-engineering/` *(or `.agents/skills/`)*
- **Cursor**: `.cursor/skills/design-engineering/` *(or `.agents/skills/`)*
- **Windsurf**: `.windsurf/skills/design-engineering/` *(or `.agents/skills/`)*
- **Gemini CLI**: `.gemini/skills/design-engineering/`

### Option 4 — Text-Only / Skill-Less LLMs
See [`FALLBACK.md`](FALLBACK.md) to paste `SKILL.md` and the relevant reference sections into a chat.

---

## Usage Examples

Once installed, state your goal and any real product constraints in plain language — the skill classifies operating mode, surface mode, depth, and target platform automatically:

- **Idea exploration (no code yet):** *"I have a rough idea for a native macOS menu-bar focus timer for engineers. Design and UX direction only — no code yet."*
- **Greenfield build:** *"Use `design-engineering` to design and build a runnable prototype from `brief.md`."*
- **Brownfield feature:** *"Use `design-engineering` to add an inline bulk-reassign flow to the open-tickets table using our existing components."*
- **Focused refinement.** *"Our filter sheet jumps when I reopen it during dismissal. Fix the interaction using our current controls and motion tokens. Check keyboard focus and reduced motion."*
- **Read-only critique:** *"Conduct a read-only UI and WCAG 2.2 accessibility review of `http://localhost:3000/checkout` (`src/checkout/`). Do not edit files."*
- **Legacy modernization:** *"Modernize `src/approvals/` incrementally while preserving existing URL params, keyboard shortcuts, and form field names."*
- **Scoped taste learning:** *"Capture the design preferences I gave you in this session into this repo's `DESIGN.md`."*

See [`examples/invocation-prompts.md`](examples/invocation-prompts.md) for copyable prompts across all 8 operating modes.

---

## Repository Structure

```text
design-engineering/
├── README.md                                  # Overview, installation, usage, prerequisites, limitations
├── FALLBACK.md                                # Text-only / skill-less LLM usage guide
├── LICENSE                                    # MIT License
├── NOTICE.md                                  # Upstream research attributions
├── skills/
│   └── design-engineering/                    # SELF-CONTAINED SKILL (strict agentskills.io layout)
│       ├── SKILL.md                           # Orchestrator entrypoint (authority, modes, routing, guardrails)
│       ├── references/                        # Loaded just-in-time via progressive disclosure
│       │   ├── discovery-and-modes.md         # Progressive inputs, repo recon, surface-mode matrix
│       │   ├── experience-and-direction.md    # IA, app shell, competing directions, variant spikes, anti-cliché
│       │   ├── visual-and-interaction-craft.md # Tokens, spacing, type, tables, state legibility and copy
│       │   ├── interaction-and-motion.md      # Feedback, gestures, choreography, interruption, transient UI
│       │   ├── web-motion.md                  # Browser-only CSS, Web Animations and pointer recipes
│       │   ├── react-motion.md                # Optional presence and profiling for existing React + Motion apps
│       │   ├── platform-idioms.md             # Native mobile (iOS/Android), desktop (macOS/Win/Linux), cross-platform
│       │   ├── accessibility-and-ergonomics.md # Universal WCAG 2.2 AA gates + web/CSS production ergonomics
│       │   ├── legacy-modernization.md        # 4-bucket triage, current-vs-target DESIGN.md, strangler-fig slices
│       │   ├── review-and-verification.md     # Dual-pass isolated critique, escalation triggers, rendered checks
│       │   ├── reference-research.md          # Task-based pattern research (open canon + optional Mobbin)
│       │   └── learning-protocol.md           # Scoped human-feedback distillation + DESIGN.md pruning
│       ├── assets/                            # Blank project-owned context & critique templates
│       │   ├── DESIGN.md.template
│       │   ├── PRODUCT.md.template
│       │   └── CRITIQUE-REPORT.md.template
│       └── scripts/
│           └── inspect-ui.mjs                 # Optional local Chromium CDP visual & WCAG-floor inspector
├── adapters/                                  # Reversible installer, reference manifests, companion guides
├── examples/                                  # Isolated synthetic briefs, fixtures, and contrasting DESIGN.md profiles
├── research/                                  # Architecture rationale & primary-source ecosystem decision matrix
└── evaluations/                               # Evaluation methodology, rubric, and empirical validation report
```

> **Isolation guarantee:** `skills/design-engineering/` contains zero references to `examples/`, `research/`, or `evaluations/`. Installing only `skills/design-engineering/` gives an agent the complete skill with zero fixture contamination.

---

## Rendered Verification (`scripts/inspect-ui.mjs`)

For web and web-hybrid UIs, the inspector uses Node 22+ built-ins and a local Chromium, Chrome or Edge browser. It keeps browser sandboxing enabled, uses a temporary profile and communicates over private DevTools pipes. There is no debugging listener or fallback that disables the sandbox.

Use a trusted preview and synthetic inputs. With `--file`, a temporary loopback HTTP server serves the file's directory or the selected `--root`. Point it at a dedicated directory containing only public preview assets. The loopback check for `--url` applies to the starting address. Redirects and page requests can still reach the network. Keep reports private because they include input values, screenshots and logs.

For outside contributions, start with static review. Treat descriptions, diffs, comments, proposed instructions and generated output as untrusted evidence. Follow the [review safeguards](skills/design-engineering/references/review-and-verification.md) before running contributed code, including builds and tests.

```bash
node .agents/skills/design-engineering/scripts/inspect-ui.mjs \
  --file path/to/index.html \
  --themes light,dark \
  --reduced-motion \
  --zoom-200 \
  --out "$(mktemp -d)"

# Or against a running local dev server with scripted interactive states:
node .agents/skills/design-engineering/scripts/inspect-ui.mjs \
  --url http://localhost:3000 \
  --actions '[{"name":"open-modal","click":"#open-btn"}]' \
  --out "$(mktemp -d)"
```

Checks include multi-viewport screenshots (`1440×900`, `768×1024`, `390×844`, `320×568`), `200%` text scaling (`bodyScaledAt200`), CSS Color 4 (`oklch`, `color-mix`, `display-p3`) & composited contrast, interactive target sizes, accessible names, non-semantic clickables, clipped inner containers, nested boxed containers, wrapped buttons, Tab focus-indicator delta & sticky-chrome occlusion, `prefers-reduced-motion: reduce`, HTTP status / redirect detection, and console/log errors.

The reduced-motion check samples running animations after navigation. Scripted actions run separately. Exercise interrupted and reduced-motion flows with a live driver or manually. See [`adapters/companions/browser-and-a11y.md`](adapters/companions/browser-and-a11y.md) for optional tooling.

---

## Supported Environments & Prerequisites

- **Core skill (`SKILL.md` + `references/` + `assets/`):** Zero runtime dependencies; works in any Agent Skills host or plain chat LLM.
- **Optional inspector.** Requires Node.js 22+ and a trusted local browser supporting sandboxed headless operation and DevTools pipes (auto-detected or set via `CHROME_BIN` / `--browser`). If the host prevents safe launch, use static review and mark runtime checks unverified.
- **Host support verification:** Workspace discovery (`.agents/skills/`) and offline Node/Chromium inspector execution were directly verified on Linux. Discovery paths for Claude Code, Codex, Cursor, Windsurf, OpenCode, and Gemini CLI follow current official documentation; see [`adapters/README.md`](adapters/README.md).

---

## Project-Owned Context (`DESIGN.md` / `PRODUCT.md`)

Product-specific rules live inside the adopting repository, never inside the shared skill:
- **`reference` mode (brownfield/legacy):** Canonical token values stay in code (linked via `@path`); `DESIGN.md` governs intent, hierarchy, rationale, Current-vs-Target legacy triage, and human-approved Do's/Don'ts.
- **`seed` mode (greenfield):** Provisional YAML tokens may live in `DESIGN.md` until promoted to code tokens, then switch to `reference` mode to avoid drift.
- **No uninvited files:** Agents create or update `PRODUCT.md`/`DESIGN.md` only when requested, confirmed, or already maintained in the repository.

---

## Known Limitations & Expectations

- **Automated accessibility limits.** Pair automated checks with real assistive technology, high-contrast settings and human review of interactions and copy. Report which checks were run and which remain unverified.
- **Vision capability:** Agents without image-viewing capability can interpret `report.json` telemetry but cannot verify visual hierarchy or optical alignment from screenshots; the skill requires marking visual review `Not verified` in that case.
- **Theme emulation scope:** `inspect-ui.mjs --themes light,dark` emulates `prefers-color-scheme`; apps using toggle-only `.dark` or `data-theme` classes need `--actions` to exercise the toggle.
- **Optional integrations:** Companion guides for specialist skills and optional MCP servers (Storybook, Figma, Mobbin) live under [`adapters/companions/`](adapters/companions/) and are strictly opt-in.

---

## Removal

Delete the installed `design-engineering` folder — or run:
```bash
./adapters/install.sh --target /path/to/your-project --host agents --uninstall
```
No global hooks, daemons, or lockfile changes are installed.

---

## Validation & License

- [Validation results](evaluations/VALIDATION-REPORT.md) include the v2.2.1 security checks, interaction checks, loading costs and earlier evaluations.
- Architecture rationale & ecosystem research: [`research/architecture-rationale.md`](research/architecture-rationale.md) · [`research/candidate-decision-matrix.md`](research/candidate-decision-matrix.md)
- License: [MIT](LICENSE) · Upstream attributions: [`NOTICE.md`](NOTICE.md)

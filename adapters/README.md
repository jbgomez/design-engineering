# Host & Companion Adapters

The reusable core lives in [`../skills/design-engineering/`](../skills/design-engineering/) and follows the open [Agent Skills specification](https://agentskills.io/specification). Everything in `adapters/` is **thin, optional, and opt-in**.

---

## Host Compatibility Matrix

| Agent Host | Workspace Skill Path (Project-Local) | Reference Packaging Manifest | Verification Status |
| --- | --- | --- | --- |
| **Cross-Agent Standard** *(Antigravity, Codex, Cursor, Windsurf, OpenCode)* | `.agents/skills/design-engineering/` | [`hosts/antigravity/plugin.json`](hosts/antigravity/plugin.json) | **Verified** against Agent Skills spec & Antigravity docs |
| **Claude Code** | `.claude/skills/design-engineering/` | [`hosts/claude-code/.claude-plugin/plugin.json`](hosts/claude-code/.claude-plugin/plugin.json) | **Documented** from official docs & upstream manifests |
| **OpenAI Codex** | `.codex/skills/design-engineering/` *(or `.agents/skills/`)* | [`hosts/codex/.codex-plugin/plugin.json`](hosts/codex/.codex-plugin/plugin.json) | **Documented** from official docs & upstream manifests |
| **Cursor** | `.cursor/skills/design-engineering/` or `.agents/skills/design-engineering/` | Standard `SKILL.md` discovery | **Documented** from official Cursor docs |
| **Windsurf** | `.windsurf/skills/design-engineering/` or `.agents/skills/design-engineering/` | Standard `SKILL.md` discovery | **Documented** from Agent Skills ecosystem docs |
| **Gemini CLI** | `.gemini/skills/design-engineering/` | [`hosts/gemini-cli/gemini-extension.json`](hosts/gemini-cli/gemini-extension.json) | **Documented** from official docs & upstream manifests |
| **Any Text-Only / Web / Custom LLM** | None required | Read [`../FALLBACK.md`](../FALLBACK.md) + `SKILL.md` directly | **Verified** (plain Markdown, zero tooling) |

> **Notes on verification & manifests:**
> - Antigravity workspace discovery conventions and offline Node.js + Chromium execution of `scripts/inspect-ui.mjs` were directly tested. Paths for Claude Code, Codex, Cursor, Windsurf, and Gemini CLI follow current official documentation and should be smoke-tested in your target runtime on first install.
> - Files under `adapters/hosts/` are **reference manifest templates** for teams packaging this skill inside their own host-specific plugins/extensions (they are not standalone installable plugin roots on their own because the skill lives cleanly under `skills/design-engineering/`).

---

## Project-Local Installation & Removal

### Option A — Agent Skills CLI (`npx skills`)
```bash
npx skills add jbgomez/design-engineering
```

### Option B — Reversible Project-Local Script (Zero Node Required)
Use [`install.sh`](install.sh) to copy or symlink ONLY the self-contained core skill (`skills/design-engineering/`) into a specific target project without touching global agent configuration:

```bash
# Dry-run preview (.agents/skills/design-engineering)
./adapters/install.sh --target /path/to/your-project --host agents --dry-run

# Install project-local copy for .agents/skills/ and Claude Code
./adapters/install.sh --target /path/to/your-project --host agents,claude

# Cleanly remove from a project
./adapters/install.sh --target /path/to/your-project --host agents,claude --uninstall
```

### Option C — Plain Manual Copy
Copy `skills/design-engineering/` directly into your project's `.agents/skills/` or `.claude/skills/` directory — no Node.js, package manager, or network access required.

---

## Optional Companion Guides

Enable these only when a specific adopting project genuinely benefits from them:

- [**Specialist Craft Skills**](companions/specialist-skills.md) — Pinned, opt-in pairing guides for Jakub Krehel's domain skills, Emil Kowalski's motion/learning skills, Vercel Web Interface Guidelines, and Impeccable.
- [**Browser & Accessibility Verification**](companions/browser-and-a11y.md) — Integrating Playwright, `@playwright/cli`, `agent-browser`, `axe-core`, or the bundled zero-dependency `inspect-ui.mjs`.
- [**Optional MCP Servers**](companions/optional-mcps.md) — Cost, authentication, privacy, and safe fallback guidance for Storybook MCP, Figma MCP / Code Connect, and Mobbin MCP.

# Optional Specialist Skill Companions

The core `design-engineering` skill is designed to deliver high-taste, accessible, full-lifecycle results on its own. Add upstream specialist skills **only** when a specific project requires deeper reference tables in a narrow craft domain.

> **Security & maintenance rule:** Review upstream skill contents and pin exact revisions before installing into a team repository. Never blindly run unpinned `npx ... install` commands in production repositories without auditing the revision first.

---

## Recommended Selective Additions (Audited 2026-12-03)

| Companion | Inspected Revision | License | When It Adds Distinct Value | Watch-Outs & Conflict Rules |
| --- | --- | --- | --- | --- |
| **Jakub Krehel's Domain Skills** (`jakubkrehel/skills`) | `672ae44a` (2026-11-18) | MIT | Deep per-domain checklists & recipes (`better-accessibility`, `better-typography`, `better-colors`, `better-layout`, `better-writing`, `better-ui`, `better-motion`, `interface-review`) in established web codebases | Install only the 1–3 domains you actually need. Treat rigid numeric constants (`scale(0.96)`, `bounce: 0`, `oklch(0 0 0 / 0.1)`) as defaults subordinate to the project's own tokens and `DESIGN.md`. |
| **Emil Kowalski's Skills** (`emilkowalski/skills`) | `f2a50de0` (2026-12-02) | MIT | Motion-heavy apps (`remove-animations`, `animate`, `gestures`, `fix-layout-shift`) or teams using React + Motion (`motion/react`) | Do not load alongside Krehel's `better-motion` simultaneously (conflicting press-scale & spring-bounce constants). `learn-taste` is already synthesized in host-neutral form inside our core `learning-protocol.md`. |
| **Vercel Web Interface Guidelines** (`vercel-labs/agent-skills` → `web-design-guidelines` v1.1.0) | `5a37a632` (2026-11-20; pins `command.md@434b7f91`) | MIT | Fast terse `file:line` static audits on React/Next.js/Tailwind codebases | Ignore its hardcoded Title Case preference when the project uses sentence case. Remember it is source-only and cannot verify rendered visuals or runtime focus. |
| **Impeccable** (`pbakaus/impeccable` v4.13.1) | `e94539ca` (2026-12-03) | Apache 2.0 | Marketing/brand-heavy projects that specifically want Impeccable's visual-world exploration, live browser variant picker, and compiled Rust detector binary | Downloads a platform binary into `~/.impeccable/bin/` (SHA-256 verified) and prompts for `npx impeccable login` on init. Keep strictly opt-in; do not combine with `design-engineering` without assigning clear authority boundaries. |

## Explicit Exclusion

- **Taste Skill (`Leonxlnx/taste-skill` v2.5.1, `952435f6`):** Rejected as a universal companion because it injects a bespoke marketing CSS kit (`system.css`), random hero/palette dealing, a blanket violet ban, and a 600-second Stop hook.

## Precedence When Companions Are Active

Always preserve the core Authority Hierarchy:
`WCAG 2.2 AA & User Scope` > `Canonical Code Contracts & Tokens` > `Project DESIGN.md / PRODUCT.md` > `design-engineering Core` > `Optional Specialist Companions`.

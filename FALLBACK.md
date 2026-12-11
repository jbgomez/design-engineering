# Text-Only & Skill-Less Agent Fallback

If your AI agent, chat interface, or model does **not** natively discover `SKILL.md` directories — or if you are working in a browser chat with no codebase, no CLI, and no local Chromium — you can still use the full Design Engineering capability with zero installation.

---

## Option 1: Agent With File-Read Access (No Skill Runner)

Paste this at the start of any fresh session:

```text
Read `skills/design-engineering/SKILL.md` and follow it for this task:
<describe your idea, product brief, screenshots, or authorized repo task here>
```

---

## Option 2: Pure Text-Only Chat (No File System Access)

1. Paste the contents of [`skills/design-engineering/SKILL.md`](skills/design-engineering/SKILL.md) into the chat (or system prompt).
2. Attach only the relevant reference sections as each phase comes up. Skip these for a simple label correction.
   - Rough idea / early concept / new flow → `references/discovery-and-modes.md` + `references/experience-and-direction.md`
   - Visual, typographic, table, color or copy craft → `references/visual-and-interaction-craft.md`
   - Feedback, gestures, overlays or motion → `references/interaction-and-motion.md` and relevant gates in `references/accessibility-and-ergonomics.md`
   - Browser animation or pointer implementation → `references/web-motion.md`. Add `references/react-motion.md` only for presence, reduced motion or profiling in an existing React web + Motion project.
   - Native mobile / desktop / cross-platform app → also attach `references/platform-idioms.md`
   - Reviewing screenshots or code → `references/review-and-verification.md` + `references/accessibility-and-ergonomics.md`
   - Planning a legacy upgrade → `references/legacy-modernization.md`
   - Turning session feedback into project rules → `references/learning-protocol.md`
3. State clearly whether you want **advice/direction only** or **code**.

---

## What Degrades Gracefully in Text-Only Mode

- **Works at full depth:** Collaborative user/task framing, assumptions & unknowns ledger, information architecture, competing structural/visual directions (including challenger options), double-sided anti-cliché discipline, copy/voice guidance, legacy triage plans, `PRODUCT.md`/`DESIGN.md` drafting, static code/screenshot critique, and scoped taste learning.
- **Explicitly marked `Not verified`:** Rendered multi-viewport layout, `320px` reflow, composited contrast over gradients/images, real keyboard `Tab`/focus-occlusion walks, interactive state transitions, and assistive-technology testing. The agent must list exact checks to run once code is rendered.

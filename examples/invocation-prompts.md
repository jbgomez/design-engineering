# Working Invocation Examples Across All 8 Operating Modes

Once `design-engineering` is installed (globally or project-locally), you do not need to declare `Mode:`, `Scope:`, or repeat verification/accessibility rules — [`SKILL.md`](../skills/design-engineering/SKILL.md) encodes those behaviors automatically. Just state your goal and any real product constraints naturally.

---

## 1. Idea-Only Exploration (No Repository, Non-Technical)
```text
I don't have any code or designs yet — just an idea. I want to build a neighborhood
tool-lending website where volunteer stewards track who borrowed lawnmowers, ladders,
and drills, and members can reserve items for the weekend without calling anyone.
Most borrowers use older phones on porch Wi-Fi; stewards work from a tablet at a
cramped garage desk on Saturday mornings. Help me think through the experience and
directions before we build anything.
```

## 2. Greenfield Prototype & Foundation
```text
Use design-engineering to design and build a runnable prototype from `brief.md`.
```

## 3. Brownfield New Feature
```text
Use design-engineering to design and implement an inline bulk-reassign action for the
open-tickets view.
```

## 4. Legacy Modernization (Bounded Safe Slice)
```text
Use design-engineering to modernize the purchase-order approval screen in `src/approvals/`
— keep our existing URL params, keyboard shortcuts, and form field names working, and
propose a safe incremental upgrade before making broad changes.
```

## 5. Substantive Redesign (Explicitly Authorized)
```text
Use design-engineering to rethink the information architecture, interaction model, and
visual identity of our scheduling workspace (keep existing API endpoints and user
permissions intact). Show me competing directions before building.
```

## 6. Independent UI Review (Read-Only)
```text
Use design-engineering to review the checkout flow at http://localhost:3000/checkout
(source in `src/checkout/`).
```

## 7. Focused Refinement (Targeted Dimension)
```text
Use design-engineering to refine typography hierarchy, numeric alignment, and motion
restraint across `src/analytics/` without changing the overall layout or visual identity.
```

## 8. Scoped Learning from Human Feedback
```text
Use design-engineering to capture the design preferences and corrections I gave you
during this session into this repo's `DESIGN.md`.
```

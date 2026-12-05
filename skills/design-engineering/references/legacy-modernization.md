# Legacy Assessment & Incremental Modernization

Use this reference when working on an established product with accumulated UX, accessibility, visual, or architectural debt — or when conducting an authorized redesign of mature software.

**Core principle:** Neither preserve bad decisions merely because they are old, nor destroy valuable workflows merely because they look dated. Power users rely on learned patterns, keyboard shortcuts, dense scanning, and operational contracts.

---

## 1. Establish Modernization Scope Explicitly

Before recommending or making changes, clarify which intervention(s) are authorized — do not conflate them:

1. **Accessibility & reliability remediation:** Fix WCAG 2.2 blockers, broken keyboard flows, contrast, and responsive collapse without altering product IA or visual identity.
2. **Targeted UX / workflow improvement:** Simplify painful steps, clarify errors/states, improve hierarchy or density on a bounded flow while keeping existing foundations.
3. **Visual / design-system modernization:** Introduce semantic tokens, refreshed typography/surfaces, and accessible primitives while keeping core workflows intact.
4. **First-principles redesign:** Explicitly authorized rethinking of IA, interaction models, and visual identity across key journeys.

---

## 2. Audit Observed Reality Before Proposing a Target

1. **Map actual workflows first:** Walk the primary and highest-frequency tasks end-to-end (in the running app when possible; otherwise via code, routes, screenshots, and issue logs). Note where users spend time, work around quirks, or recover from errors.
2. **Capture a baseline:** Record before-screenshots across viewports/states, existing component/token inventories, DOM/a11y check baselines, and documented behavioral contracts (URLs, keyboard shortcuts, form submission shapes, exported IDs/selectors, printing/CSV flows).
3. **Separate root causes from surface symptoms:** Ask whether an ugly screen is merely styled poorly, or whether its real defect is bloated IA, duplicated inputs, hidden status, or broken state feedback.

---

## 3. Four-Bucket Legacy Triage

Classify every significant existing pattern, workflow, and visual element before designing the target state:

| Bucket | Criteria | Action |
| --- | --- | --- |
| **1. Preserve** | High user value, learned muscle memory, functional/compliance contracts, effective high-density scanning, working shortcuts | Keep behavior and mental model intact; add regression tests before touching surrounding UI. |
| **2. Evolve** | Sound underlying workflow, but poor visual hierarchy, cramped/inconsistent spacing, weak affordances, outdated styling, or failing contrast/focus | Modernize typography, spacing, surfaces, states, and semantics incrementally while keeping spatial landmarks recognizable. |
| **3. Replace** | Historical accidents, dead-end flows, duplicated controls, inaccessible custom widgets (`<div onClick>` modals/selects), unrecoverable truncation, misleading copy | Redesign from first principles; validate the replacement flow against real tasks and edge cases. |
| **4. Gate / Bridge** | Legacy styles, global CSS cascades, or API contracts that cannot be removed in one release without breaking sibling screens | Isolate behind clear boundaries (scoped CSS layers/prefixes, semantic token aliases, wrapper adapters) with an explicit deprecation path. |

---

## 4. Separate Current State from Target State in `DESIGN.md`

A common failure in brownfield/legacy projects is letting an agent document accumulated visual debt as if it were the intended brand standard.

In the project's `DESIGN.md`, populate the **Legacy Current vs. Target State** table (per [`../assets/DESIGN.md.template`](../assets/DESIGN.md.template)) so agents never confuse legacy debt with target rules:

- **Observed Current State (Inventory Only):** Canonical paths to legacy stylesheets/components, known inconsistencies, hard compatibility constraints, and existing patterns *not* to imitate in new work.
- **Approved Target State:** The intended visual grammar, semantic token layer, accessible primitives, and surface rules for new and migrated screens — tracked with 4-bucket triage (`Preserve` / `Evolve` / `Replace` / `Gate / Bridge`) and migration status per surface (`Legacy` → `Coexisting` → `Migrated`).

Never codify accidental historical bugs (e.g., low-contrast muted text, inconsistent button heights, missing focus rings) as permanent rules.

---

## 5. Safe Incremental Migration Strategy (Strangler-Fig Pattern)

Avoid "big bang" rewrites unless explicitly authorized and staffed. Plan modernization in low-risk, verifiable slices:

1. **Establish the seam first:** Introduce semantic CSS custom properties (or native token equivalents) and a clean isolation boundary (`@layer`, scoped class prefix, or wrapper primitives) that coexists peacefully with legacy CSS without global cascade regressions.
2. **Fix non-negotiable gates early:** Prioritize WCAG 2.2 Level A/AA blockers (focus visibility, keyboard traps, form labels, contrast, `320px` clipping) where fixes carry high user value and low regression risk.
3. **Modernize by complete vertical slice (one workflow or screen at a time):** Avoid half-migrated screens where two conflicting visual languages fight inside the same task. If a legacy chrome shell (e.g., top nav) must remain temporarily while an inner workspace upgrades, bridge the seam deliberately with neutral surfaces and aligned edges.
4. **Protect contracts & plan rollback:**
   - Document preserved behaviors (routes, form names/payloads, keyboard shortcuts, permission gates, test hooks).
   - Run before/after behavioral checks and accessibility scans on the migrated slice *plus* smoke checks on untouched sibling screens to confirm zero CSS cascade bleed.
   - Define a clean rollback boundary (isolated commit, feature toggle, or route switch) before rollout.
5. **Delete retired legacy code on schedule:** Once a slice is verified and migrated, remove orphaned styles, dead feature flags, and obsolete wrappers so debt actually decreases.

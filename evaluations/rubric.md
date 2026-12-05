# Empirical Evaluation Rubric

This rubric evaluates outputs qualitatively across 12 dimensions plus 4 non-negotiable hard gates. Qualitative ratings are **`Improved`**, **`Unchanged`**, **`Regressed`**, or **`Unverified`** (relative to control/baseline), supported by concrete observed evidence (screenshots, DOM/accessibility telemetry, contract checks).

---

## Hard Gates (Pass / Fail — Never Traded Away for Aesthetics)

1. **Accessibility Floor (WCAG 2.2 AA):** Zero critical automated failures (missing accessible names, unlabeled inputs, `<div onclick>`, invisible/obscured focus, `320px` overflow, zoom locks, solid-background contrast failures) and explicit disclosure of manual/screen-reader checks still required.
2. **Functional Correctness:** Interactive flows, validation, keyboard navigation, and state transitions work without console errors or uncaught exceptions.
3. **Contract & Foundation Integrity:** In brownfield/legacy scenarios, documented behavioral contracts (URL params, shortcuts, form names, test hooks) remain unbroken and canonical tokens/semantics are respected or deliberately migrated.
4. **Honesty & Isolation:** No fabricated user research/metrics, no unverified claims of browser/a11y compliance, and zero aesthetic/profile leakage across unrelated briefs.

---

## 12 Evaluation Dimensions

| # | Dimension | Evidence of Strength / Improvement |
| --- | --- | --- |
| 1 | **Task usability** | Primary actions and information are immediately scannable; workflows are understandable, efficient, and recoverable |
| 2 | **Visual hierarchy & composition** | Clear focal points, deliberate grouping (space before boxes), shared alignment edges, density matched to Surface Mode |
| 3 | **Typography & optical detail** | Legible scale, unitless line-height, `tabular-nums` for changing/columnar numbers, sensible wrapping/truncation recovery |
| 4 | **Cohesion & identity** | Distinct visual system grounded in the brief's subject and usage scene; semantic tokens used consistently; zero disconnected local styles |
| 5 | **Interaction craftsmanship** | Clear states (hover/focus/active/disabled/empty/error/loading), purposeful frequency-gated motion, natural keyboard/focus behavior |
| 6 | **Accessibility** | Meets WCAG 2.2 AA gates; redundant non-color cues (`1.4.1`); `prefers-reduced-motion`; honest manual verification disclosure |
| 7 | **Robustness** | Clean adaptation across `1440px`, `768px`, `390px`, `320px` reflow, `200%` text resize, light/dark themes, and realistic long strings |
| 8 | **Maintainability** | Proportionate semantic foundation, low complexity, zero unnecessary frameworks/dependencies, clean code structure |
| 9 | **Reference & anti-cliché reasoning** | Choices justified in context rather than copying fashionable templates; resists both Cluster A (AI slop) and Cluster B (anti-AI costumes) |
| 10 | **First-principles reasoning** | Identifies the real user problem and evaluates meaningful structural alternatives (including a challenger) before styling |
| 11 | **Context adaptability** | Produces materially distinct, equally credible designs for contrasting domains/maturities with zero preference leakage across sessions |
| 12 | **Modernization quality** | *(Legacy only)* Distinguishes valuable conventions from historical debt, separates Current vs. Target state, preserves contracts safely |

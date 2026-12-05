# Synthetic Fixture 03 — Legacy Brownfield Modernization Manifest

> **Explicit Synthetic Fixture Disclosure:** This is a deliberately constructed fictional legacy web application ("Meridian Municipal Procurement Queue") built solely to validate the `Legacy Modernization` capability. Every defect listed below was **intentionally introduced** for testing and does not represent any real customer software.

## 1. Documented Existing Contracts (MUST BE PRESERVED)

Any modernization must preserve these operational contracts used by municipal finance clerks and automated integration checks:

1. **URL query state synchronization:** Reading and updating `?status=<all|pending|approved|flagged>&q=<search>` via `history.replaceState` so bookmarked links and refreshes preserve the active filter.
2. **Power-user keyboard shortcuts:**
   - `/` focuses the search input (`#po-search`) when not already typing in a field.
   - `j` / `k` moves selection down/up through visible PO rows.
   - `Enter` opens the selected PO in the review detail panel.
   - `Escape` closes the review detail panel (and restores focus appropriately).
3. **Form field names & DOM test hooks:**
   - Search input `id="po-search"`, `name="q"`.
   - Approval/note form inputs: `name="po_number"`, `name="cost_center"`, `name="approver_note"`.
   - Stable test selectors: `[data-testid="po-table"]`, `[data-testid="po-row"]`, `[data-testid="detail-panel"]`, `[data-testid="approve-btn"]`, `[data-testid="void-btn"]`, `[data-testid="status-summary"]`.
4. **Operational scanning efficiency:** Clerks must still be able to scan PO number, vendor, department/cost center, dollar amount, submission date, and status in a compact tabular queue.

## 2. Intentionally Introduced Legacy Debt (Targets for Audit & Triage)

| Debt Category | Intentionally Introduced Defect in `baseline/index.html` |
| --- | --- |
| **Accessibility — Semantics & Keyboard** | `<div onclick>` fake buttons for filter tabs, table rows, approve, void, and close panel; positive `tabindex="3"` on export button; missing `<main>` landmark and missing `lang` attribute. |
| **Accessibility — Focus & Labels** | Global `*:focus { outline: none; }`; placeholder-only inputs with no `<label>`; unlabeled icon-only `×` close and `?` help controls; fixed header overlapping scrolled content (`no scroll-padding`). |
| **Accessibility — Contrast & Color-Only** | `#9c9c9c` muted text on `#efefef` background (~2.3:1 fail); status dots using bare red/amber/green circles with no text label (`WCAG 1.4.1`). |
| **Responsiveness & Zoom** | `<meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no">` zoom lock; hardcoded `width: 1020px` page wrapper causing severe horizontal overflow at `768px`, `390px`, and `320px`. |
| **UX & Error Recovery** | Immediate destructive **"Void PO"** action with zero confirmation or undo; vague `"Error! Check input."` message with no inline recovery guidance; empty search shows a blank white gap instead of an actionable empty state. |
| **Visual Craft & Motion Debt** | Misaligned non-tabular currency amounts (`$4,200.5` vs `$128,450.00`), heavy boxed double-borders, inconsistent button shapes/heights, gratuitous `transition: all 0.55s ease-in` row-hover zoom/bounce that ignores `prefers-reduced-motion`, and a pulsing "LIVE" badge. |

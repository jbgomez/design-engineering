---
name: "Northstar Clinical Triage Workstation (Synthetic Example)"
mode: reference
surface_mode: operate
status: established
last_reviewed: 2026-12-03
---

# Northstar Clinical Triage — Design Context *(Fictional Synthetic Example)*

> **Synthetic fixture notice:** This is an isolated illustrative profile showing a high-density, mission-critical `Operate` workspace in `reference` mode. It is **not** a default aesthetic for any real product.

## Overview

- **Product purpose & primary audience:** Acute-care intake nurses and triage coordinators screening incoming patient referrals, flagging high-acuity alerts, and assigning beds across 8–12 hour hospital shifts.
- **Usage scene:** Dual-monitor clinical workstations (1280–1920px wide) under both bright fluorescent day wards and dimmed night-station lighting; heavy keyboard + mouse switching; zero tolerance for ambiguous severity states or delayed confirmation.
- **Conceptual anchor:** An aviation flight-strip rack paired with a Swiss railway timetable — immediate visual scanning of ordered rows, unmistakable status geometry, zero ornamentation.
- **Operational qualities (with trade-offs):**
  - **Density over marketing whitespace:** 18–24 patient rows visible per screen without vertical paging, trading airy padding for rapid comparative triage.
  - **Zero-delay predictability over delight:** Instant state transitions and stable row positions so a nurse never clicks a shifting target during an alert update.

## Canonical Implementation Sources

- **Tokens / Theme:** `@src/styles/clinical-tokens.css` *(canonical CSS custom properties; do not duplicate hex values here)*
- **Component Primitives:** `@src/components/primitives/`

## Colors

- **Strategy:** Restrained neutral canvas + strictly reserved clinical acuity semantics.
- **Semantic roles & boundaries:**
  - Cool neutral surface tiers separate the live queue table from the right-hand patient detail pane without heavy drop shadows.
  - Acuity levels (Critical / Urgent / Routine) **always** combine color with distinct geometric badge shapes and explicit text codes (`A1`, `A2`, `A3`) so colorblind staff and monochrome prints read accurately.
  - Primary interactive blue is reserved strictly for active focus, selected row indicator, and primary assignment action — never used for decorative headers.
  - Both Day (`light`) and Night Station (`dark`) themes maintain `≥ 7:1` contrast for primary clinical identifiers and `≥ 4.5:1` for metadata.

## Typography

- **Families & roles:** Single neutral grotesque sans-serif for all UI text; monospace strictly for MRN codes, vitals timestamps, and dosage measurements.
- **Hierarchy & scale logic:** Compact fixed `rem` scale (`1.125` ratio, `13–14px` table cells, `18px` patient header). `tabular-nums` mandatory on every vital sign, wait-time counter, and timestamp column.

## Motion & Micro-interaction

- **Instant by default:** Row selection, filter toggles, acuity sorting, and keyboard shortcuts (`J`/`K`/`A`/`E`) have **0ms animation**.
- **Exception:** Newly arriving Critical (`A1`) rows highlight with a single subtle non-flashing background settle (respecting `prefers-reduced-motion` via an instant static border + badge indicator). No pulsing or infinite blinking elements.

## Do's and Don'ts

- **Do** preserve row stability during background polling (queue new arrivals behind an explicit `"3 new referrals · Show"` banner instead of jumping rows under the pointer).
- **Don't** wrap individual patient records in rounded marketing cards — tabular columns enable 3× faster cross-patient vital comparison.
- **Don't** auto-dismiss error or assignment-conflict toasts; clinical errors stay visible until acknowledged or resolved.

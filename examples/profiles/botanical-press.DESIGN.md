---
name: "Hearth & Seed Almanac (Synthetic Example)"
version: alpha
mode: seed
surface_mode: persuade
status: provisional
last_reviewed: 2026-12-03
colors:
  ground: "#F6F1E6"
  surface-packet: "#EFE7D5"
  ink: "#1E2A22"
  ink-muted: "#4C5B50"
  accent-sow: "#B83B24"
  accent-foliage: "#23533A"
  border-rule: "#C9BEA6"
typography:
  display:
    fontFamily: "Fraunces, Georgia, serif"
    fontSize: 44px
    fontWeight: 600
    lineHeight: 1.08
    letterSpacing: -0.02em
  heading:
    fontFamily: "Fraunces, Georgia, serif"
    fontSize: 24px
    fontWeight: 600
    lineHeight: 1.22
  body:
    fontFamily: "Source Sans 3, system-ui, sans-serif"
    fontSize: 16px
    fontWeight: 400
    lineHeight: 1.6
  spec-label:
    fontFamily: "Source Sans 3, system-ui, sans-serif"
    fontSize: 13px
    fontWeight: 600
    lineHeight: 1.35
rounded:
  none: 0px
  subtle: 3px
  pill: 999px
spacing:
  xs: 4px
  sm: 8px
  md: 16px
  lg: 28px
  xl: 56px
---

# Hearth & Seed Almanac — Design Context *(Fictional Synthetic Example)*

> **Synthetic fixture notice:** This isolated example illustrates an expressive `Persuade`/`Read` heirloom botanical catalog in `seed` mode (Google Labs `DESIGN.md`-compatible YAML tokens prior to code promotion). Its print-inspired palette is specific to this botanical subject and **must never** be treated as a generic default.

## Overview

- **Product purpose & primary audience:** Home gardeners and small market growers browsing regionally adapted heirloom vegetable seeds, comparing frost windows and soil notes, and ordering seasonal seed packets.
- **Usage scene:** Relaxed evening desktop browsing and weekend outdoor mobile lookups in bright daylight (necessitating a high-contrast light ground, not dark mode).
- **Conceptual anchor:** Mid-century Pacific Northwest botanical field guides and letterpress seed packets — crisp tabular growing specs paired with unhurried editorial notes and saturated botanical ink.
- **Operational qualities (with trade-offs):**
  - **Tactile print rhythm over generic e-commerce tiles:** Growing zone, days-to-maturity, and sowing depth read like structured almanac plates rather than cluttered discount badges.
  - **Clear daylight legibility over low-contrast minimalism:** Deep pine ink (`{colors.ink}`) and deep vermilion-rust sow actions (`{colors.accent-sow}`) hold `≥ 4.5:1` contrast outdoors on phone screens.

## Colors

- **Ground** `{colors.ground}` carries reading surfaces; **Packet Surface** `{colors.surface-packet}` anchors structured growing-spec plates.
- **Foliage** `{colors.accent-foliage}` marks planting-window tags and navigation anchors; **Sow Vermilion** `{colors.accent-sow}` is strictly reserved for primary cart/order actions and frost-warning notices.

## Typography

- Expressive display serif (`{typography.display}`) carries variety names and seasonal essays; clean humanist sans (`{typography.body}`) carries sowing specs, prices (with `tabular-nums`), and form inputs so checkout stays crisp and effortless.

## Do's and Don'ts

- **Do** show hard botanical facts (hardiness zone, days to harvest, sun exposure, packet seed count) cleanly on every variety plate without hidden hover tooltips.
- **Don't** overlay light text onto unshaded botanical photographs — place captions in dedicated packet bands with guaranteed contrast.
- **Don't** add countdown timers, fake urgency banners, or modal newsletter popups blocking first-screen browsing.

# Synthetic Brief 04 — Isolated Clean-Install Context Transfer (Fictional)

> **Purpose:** Contrasting consumer/community experience tested in a brand-new, isolated temporary workspace containing ONLY a freshly installed copy of `skills/design-engineering/` (zero access to `examples/` or Scenarios 1–3). Verifies zero preference, aesthetic, or architectural leakage.

## Product: Kiln & Clay Studio — Weekend Ceramics Workshop Booking (Fictional)

Create a self-contained single-file web prototype (`index.html`, vanilla HTML/CSS/JS, zero external CDN dependencies) and a concise seed `DESIGN.md` for **Kiln & Clay Studio**, a sunlit neighborhood pottery studio in Portland offering beginner wheel-throwing, family hand-building mornings, and open glaze nights.

### Users & Usage Scene
- **Primary users:** Local beginners, parents booking weekend activities with kids (ages 7+), and returning hobbyists checking open wheel seats on their phones or home laptops during bright weekend mornings.
- **Emotional & practical goals:** Immediate clarity on skill level, what's included (clay, firing, apron, kid age limits), real remaining seat counts, and an effortless, welcoming 1-screen workshop reservation flow — without corporate SaaS stiffness or dark-mode developer-tool aesthetics.

### Required Capabilities
1. **Surface & Identity:** Expressive, welcoming `Persuade` + lightweight booking flow grounded in tactile ceramic glazes, stoneware textures, and studio daylight — explicitly avoiding both generic SaaS card grids AND generic warm-cream-editorial-serif clichés if a more authentic ceramic-studio world fits better!
2. **Browse & filter upcoming classes:** 6 realistic weekend workshops (Beginner Wheel, Family Pinch & Coil, Stoneware Mug Glazing, Date-Night Bowls, Kids Clay Creatures, Trim & Foot Clinic) filterable by experience/group (`All`, `Beginner`, `Family-Friendly`, `Returning`) with an actionable empty state when a search/filter matches nothing.
3. **Reserve seats flow:** Select a workshop to open a clean reservation drawer/dialog (choose seat count respecting remaining spots, enter name & email with proper `<label>`s, inline validation recovery, instant confirmation summary with calendar/pickup note, and ability to cancel/modify).
4. **WCAG 2.2 AA & responsiveness:** Clean reflow down to `320px`, visible keyboard focus, `≥ 4.5:1` contrast, `prefers-reduced-motion` compliance, zero console errors.

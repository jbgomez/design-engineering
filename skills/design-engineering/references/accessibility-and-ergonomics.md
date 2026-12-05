# Accessibility & Production GUI Ergonomics

Use this reference to uphold **WCAG 2.2 Level AA** — the non-negotiable universal baseline across web, native mobile, native desktop, and cross-platform GUIs (unless a stricter project standard applies). Section 1 applies universally to **all GUI platforms**; Section 2 covers **Web & CSS production ergonomics**. For native mobile/desktop APIs and ergonomics (VoiceOver, TalkBack, Dynamic Type, NSAccessibility, UIA, AT-SPI), load [platform-idioms.md](platform-idioms.md) alongside Section 1.

---

## 1. Universal Non-Negotiable Accessibility Gates (WCAG 2.2 AA)

Distinguish **hard criteria** (WCAG 2.2 Level A/AA failures — always `HIGH` severity) from **usability heuristics** (valuable polish, never falsely reported as a WCAG violation).

### Semantics, Accessible Names & Dynamic State (`4.1.2`, `2.5.3`)
- **Native controls first:** Prefer native platform/HTML controls (`<button type="button">`, `<a href>`, `<label>`, `<input>`, `<select>`, `<dialog>`, `<table>`, `<main>`, `<nav>` on web; native controls in SwiftUI/UIKit/Compose/Qt/GTK) over custom clickable containers. On web, use `<button>` for actions and real `<a href>` for navigation (preserving Cmd/Ctrl-click, middle-click, and URL preview) — never bind primary navigation to `div[onClick]`.
- **Programmatic name matches visible label (`2.5.3`):** Every interactive control exposes an accessible name containing its visible label text. Icon-only controls require action-oriented labels (e.g., `"Delete row"`, never `"Trash icon"`). Hide decorative icons/artwork from assistive tech (`aria-hidden="true"` / `alt=""` on web; never hide a focusable element or its ancestor).
- **Expose live interactive state (`4.1.2`):** Keep dynamic states synchronized programmatically — toggles (`aria-pressed` / checked state), disclosures/menus/drawers (`aria-expanded` + `aria-controls`), current navigation item (`aria-current="page"`), selected tabs/options (`aria-selected`), and busy/disabled states.

### Keyboard Navigation & Focus Management (`2.1.1`, `2.1.2`, `2.4.7`, `2.4.11`)
- **Full keyboard operability (`2.1.1`, `2.1.2`):** Every pointer action has a keyboard path with zero keyboard traps. On web, follow [WAI-ARIA APG](https://www.w3.org/WAI/ARIA/apg/) patterns (Escape dismisses overlays; Arrow keys navigate composite widgets via roving `tabindex="0"/"-1"` or `aria-activedescendant`; never use positive `tabindex > 0`).
- **Visible focus (`2.4.7`, `1.4.11`):** Every focusable control has an unmistakable `≥ 3:1` focus indicator that survives OS high-contrast / `forced-colors` mode. On web, style `:focus-visible` (avoiding spurious mouse-click rings while preserving keyboard focus); never strip `outline: none` without a verified compliant replacement.
- **Focus Not Obscured (`2.4.11` — WCAG 2.2):** Sticky headers, floating toolbars, banners, or footers must never cover the focused element (on web, set `scroll-padding-block-start` / `scroll-margin-top` to clear sticky chrome).
- **Modal focus containment & restoration:** Trap focus inside modal overlays while open, dismiss on `Escape`, and restore focus to the invoking trigger on close. On web, prefer native `<dialog>` via `showModal()` (automatic backdrop `inert` + Escape); for custom overlays, set `inert` on background siblings with `role="dialog"` and `aria-modal="true"`.
- **View/route transitions:** On client-side route changes, update the document/window title and move focus intentionally to the new view's primary heading or `<main>`.

### Contrast, Color & Sensory Independence (`1.4.1`, `1.4.3`, `1.4.11`)
- **Text contrast (`1.4.3`):** `≥ 4.5:1` for normal text; `≥ 3:1` for large text (`≥ 24px` regular or `≥ 18.67px` bold). Measure foreground against the **actual composited background** (accounting for translucency, overlays, or imagery behind text).
- **Non-text contrast (`1.4.11`):** `≥ 3:1` for interactive control boundaries (inputs, checkboxes, focus rings), active indicators, and meaningful graphical elements.
- **Not color alone (`1.4.1`):** Statuses, validation errors, prose links, and active states must pair color with a second non-color cue (text label, icon, underline, shape, or pattern).

### Targets, Pointer Modality & Drag Alternatives (`2.5.7`, `2.5.8`)
- **Target size floors (`2.5.8` AA + platform floors):**
  - *Web / pointer default:* Minimum `24×24 CSS px` (or spacing exception); aim for `40–44px` on touch/primary actions where density allows.
  - *Native mobile touch floors:* `≥ 44×44 pt` on iOS and `≥ 48×48 dp` on Android (see [platform-idioms.md](platform-idioms.md)).
  - Extend hit areas via padding/pseudo-elements without overlapping adjacent targets; mark decorative overlays `pointer-events: none`.
- **Dragging movements (`2.5.7` AA):** Every drag-and-drop, swipe, or slider/reorder gesture must provide an equivalent single-pointer (click/button/menu) and keyboard alternative unless dragging is genuinely essential.
- **Hover safety:** On web, guard hover-only styles inside `@media (hover: hover)` so touch taps don't leave sticky hover states.

### Forms, Validation, Auth & Announcements (`3.3.1`, `3.3.3`, `3.3.7`, `3.3.8`, `4.1.3`)
- **Explicit labels:** Every input has an explicit associated label (`<label for>` or wrapping `<label>` on web — placeholders are examples, never labels). Checkboxes/radios share one unbroken clickable hit area with their label.
- **Input ergonomics & accessible auth (`3.3.7`, `3.3.8`):** Provide accurate input type, keyboard/inputmode, `name`, and `autocomplete`; disable spellcheck on emails, usernames, and codes. **Never block paste** (`onPaste` + `preventDefault`) or password managers (`3.3.8`), and avoid asking users to re-type information already entered in the same flow (`3.3.7 Redundant Entry`).
- **Validate-on-submit over silent disabled buttons:** Prefer validating on submit (plus inline feedback once touched) over disabling submit with zero explanation of what is missing. Exception: explicit destructive-name confirmation where the single condition is stated beside the button.
- **Error recovery:** On error, flag invalid state programmatically (`aria-invalid="true"`), bind inline recovery copy (`aria-describedby`), and move focus to the first invalid field or an accessible error summary. Preserve user input (and the last valid derived output in interactive calculators/filters) rather than silently wiping or clamping entries.
- **Live announcements & timing (`4.1.3`, `2.2.1`, `2.2.2`):** On web, mount a persistent empty polite live region (`role="status"` / `aria-live="polite"`) *before* injecting status text; reserve `role="alert"` for urgent untied errors. Toasts with actions or errors must not auto-dismiss before a user can read and act on them.

### Zoom, Reflow & Motion Safety (`1.4.4`, `1.4.10`, `2.2.2`; plus `2.3.3` AAA safety floor)
- **Reflow (`1.4.10`) & Resize (`1.4.4`):** Reflow cleanly at `320 CSS px` width without horizontal page scrolling (except genuinely 2D content like wide data tables or maps, scrolling inside their own contained region) and survive `200%` text scaling / Dynamic Type / HiDPI scaling without clipping or overlapping controls.
- **Reflow under `200%` text resize:** Fixed-pixel viewport queries (`@media (max-width: ...px)`) never trigger under text-only resize on wide monitors (`1280px+`). Prefer `@container` queries with `rem` thresholds (or fluid wrapping layouts) so wide tables and timelines structurally reflow into stacked cards under *both* narrow containers and `200%` text resize.
- **Never block zoom:** Never set `maximum-scale=1` or `user-scalable=no`. Size typography in scalable units (`rem` / `sp` / Dynamic Type) and containers with `min-height` rather than rigid `height`. On mobile web, keep input `font-size ≥ 16px` on narrow touch viewports to prevent iOS Safari auto-zoom.
- **Reduced motion & auto-play (`2.2.2` Level A; `2.3.3` Level AAA — adopted here as a safety floor):** Stop decorative loops and suppress spatial/parallax motion under `prefers-reduced-motion: reduce` / OS Reduce Motion (cite `2.3.3` accurately as Level AAA rather than AA when auditing compliance). Moving or auto-updating content lasting `> 5s` alongside other content needs a visible pause/stop/hide control (`2.2.2` Level A).

---

## 2. Web & CSS Production Ergonomics Checklist

High-value engineering details for web and web-hybrid stacks (skip for native mobile/desktop; use [platform-idioms.md](platform-idioms.md) instead):

- **Layout stability & flex/grid safety:** Put `min-width: 0` on flex children and `minmax(0, 1fr)` on CSS Grid tracks holding long strings or tables so content cannot blow out layouts. Use `width: 100%` (not `100vw`, which causes desktop scrollbar overflow), `min-height: 100dvh` (or `100svh` for fixed-height panes where address-bar resizing causes jitter), and `@container` queries inside reusable components.
- **Scroll & touch polish:** Add `overscroll-behavior: contain` to scrollable modals, drawers, and side panels. Use `touch-action: manipulation` on tap targets to remove double-tap delay. Apply `env(safe-area-inset-*)` on full-bleed mobile layouts (`viewport-fit=cover`). Preserve pull-to-refresh on coarse pointers (`@media (pointer: fine)` if suppressing page overscroll).
- **Dark mode & native widgets:** Declare `color-scheme: light dark` (or active scheme) on `<html>` so native scrollbars, form controls, and `<select>` menus match the theme; explicitly set `background-color` and `color` on `<select>`/`<option>` to prevent unreadable Windows dark-mode menus. Sync `<meta name="theme-color">` with page chrome.
- **Internationalization & RTL:** Set document `lang` and `dir`. Use CSS logical properties (`padding-inline`, `margin-block`, `inset-inline-start`, `text-align: start`) so layouts mirror cleanly in RTL. Wrap mixed-direction tokens (URLs, IDs, handles) in `<bdi>` and brand/code literals in `translate="no"`. Format dates, numbers, and currencies via `Intl.DateTimeFormat` / `Intl.NumberFormat`; construct translated sentences whole with plural rules instead of concatenating fragments.
- **URL state & unsaved edits:** Persist shareable UI state (tabs, active filters, sort order, search queries, pagination) in URL query params/routes so refresh, back-button, and link sharing work naturally. Warn before discarding unsaved form edits.
- **Performance & media:** Declare explicit `width`/`height` or `aspect-ratio` on images (preventing CLS); lazy-load below-the-fold media (`loading="lazy"`) and prioritize above-the-fold hero media (`fetchpriority="high"`). Virtualize or paginate large lists (`> 50–100` complex rows) or use `content-visibility: auto`. Avoid reading layout geometry (`getBoundingClientRect`, `offsetHeight`) inside tight loops.

---

## 3. Automated vs. Manual Accessibility Boundaries

Automated tools (`axe-core`, Lighthouse, Playwright DOM audits, `scripts/inspect-ui.mjs`, Accessibility Scanner) reliably catch only **~30–50%** of WCAG 2.2 issues. **Never declare an interface "WCAG compliant" from automated scans alone.** Always document what was verified versus what still requires manual or assistive-tech testing:

| Automated Tools Can Verify | Requires Manual / Human / Assistive-Tech Verification |
| --- | --- |
| Presence of `alt`, `<label>`, `aria-label`, `lang`, `<main>` | Whether `alt` text, labels, headings, and error messages are clear and accurate |
| Solid/composited simple background contrast ratios | Contrast over gradients, photos, translucent overlays, and animated states |
| Presence of focusable elements & basic focus styles | Logical reading/Tab order, complete keyboard flows across overlays, focus restoration |
| Target geometry floors & `320px` overflow | Real-device touch ergonomics, single-pointer drag alternatives (`2.5.7`), cognitive load |
| Static DOM/tree semantics | Real VoiceOver / TalkBack / NVDA / JAWS / Orca announcements and live-region timing |
| Presence of reduced-motion rules | Visual comfort of motion, color-only meaning (`1.4.1`), redundant entry (`3.3.7`), auth ergonomics (`3.3.8`) |

# Accessibility & Production GUI Ergonomics

Use [WCAG 2.2 A/AA](https://www.w3.org/TR/WCAG22/) as the default design baseline. For non-web software, apply its intent using [WCAG2ICT guidance](https://www.w3.org/TR/wcag2ict-22/) and [host conventions](platform-idioms.md). Apply stricter project requirements. Skip Section 2 outside web rendering.

---

## 1. Accessibility Gates Across Platforms

Report an applicable A/AA failure as `HIGH`. Distinguish the criterion and its exceptions from stricter safety policies, recommended implementation techniques and aesthetic choices.

### Semantics, Accessible Names & Dynamic State (`4.1.2`, `2.5.3`)
- **Native controls first.** Prefer the platform's action, navigation, input and dialog controls. Reuse accessible project primitives before implementing custom behavior.
- **Accessible names (`2.5.3`).** Include visible label text in the programmatic name. Give icon-only actions a name describing the task (e.g., “Delete row”). Hide decorative artwork from assistive technology without hiding focusable controls or their ancestors.
- **Interactive state (`4.1.2`).** Expose the appropriate role, value and state. Distinguish pressed, checked, selected, current, expanded, busy and disabled. Synchronize changes with the accepted operation.

### Keyboard Navigation & Focus Management (`2.1.1`, `2.1.2`, `2.4.7`, `2.4.11`)
- **Keyboard access.** Support all functions without precise keystroke timing, except those intrinsically dependent on the movement path. Provide a keyboard exit from each component. Follow the host's key conventions.
- **Visible focus (`2.4.7`, `1.4.11`).** Preserve the platform indicator or provide an unmistakable replacement. Check contrast of custom focus cues against adjacent colors and verify visibility in high contrast mode.
- **Focus Not Obscured (`2.4.11`).** Author-created content must not entirely hide a component receiving keyboard focus. Aim for full visibility even during overlay transitions or beneath sticky chrome.
- **Modal focus.** Move focus inside on open, contain it while modal and support platform dismissal (including Escape where available). Restore focus to the invoker or a logical successor if it vanished or the workflow advanced. Keep background interaction unavailable while modal.
- **View changes.** Update the view title and place focus intentionally when changing destinations. Preserve the user's place for in-context updates.

### Contrast, Color & Sensory Independence (`1.4.1`, `1.4.3`, `1.4.11`)
- **Text contrast (`1.4.3`):** `≥ 4.5:1` for normal text; `≥ 3:1` for large text (`≥ 24px` regular or `≥ 18.67px` bold). Measure foreground against the **actual composited background** (accounting for translucency, overlays, or imagery behind text).
- **Non-text contrast (`1.4.11`).** Verify 3:1 against adjacent colors for visual details needed to identify controls, state or meaningful graphics. Exclude purely decorative borders and unmodified platform controls where exempt.
- **Not color alone (`1.4.1`):** Statuses, validation errors, prose links, and active states must pair color with a second non-color cue (text label, icon, underline, shape, or pattern).

### Targets, Gestures & Additional Content (`2.5.1`, `2.5.2`, `2.5.7`, `2.5.8`, `1.4.13`)
- **Target size (`2.5.8`, AA).** On web, check `24×24 CSS px` or a [specific exception](https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html) such as adequate spacing. Aim for larger touch targets (often 40–44 CSS px). Follow [native touch guidance](platform-idioms.md) on mobile. Extend hit areas without overlap.
- **Input alternatives.** Offer a simple single-pointer action for multipoint or path-dependent gestures (`2.5.1`, A) and a non-drag pointer option for dragging (`2.5.7`, AA). Exceptions cover essential gestures and, for dragging, unmodified user-agent behavior. Check keyboard access separately.
- **Pointer cancellation (`2.5.2`, A).** Prefer native activation on release. Avoid committing on contact. For custom presses, check for an abort or undo path, release that reverses the press, or a genuinely essential down action.
- **Content on hover or focus (`1.4.13`, AA).** For author-controlled additional content, allow dismissal without moving focus or pointer unless it reports an input error or obscures/replaces nothing. Hover-triggered content must allow pointer travel onto it. Keep it available until the trigger ends, it is dismissed or the information becomes invalid.

### Forms, Validation, Auth & Announcements (`3.3.1`, `3.3.3`, `3.3.7`, `3.3.8`, `4.1.3`)
- **Explicit labels:** Every input has an explicit associated label (`<label for>` or wrapping `<label>` on web — placeholders are examples, never labels). Checkboxes/radios share one unbroken clickable hit area with their label.
- **Input ergonomics & accessible auth (`3.3.7`, `3.3.8`):** Provide accurate input type, keyboard/inputmode, `name`, and `autocomplete`; disable spellcheck on emails, usernames, and codes. **Never block paste** (`onPaste` + `preventDefault`) or password managers (`3.3.8`), and avoid asking users to re-type information already entered in the same flow (`3.3.7 Redundant Entry`).
- **Validate-on-submit over silent disabled buttons:** Prefer validating on submit (plus inline feedback once touched) over disabling submit with zero explanation of what is missing. Exception: explicit destructive-name confirmation where the single condition is stated beside the button.
- **Error recovery:** On error, flag invalid state programmatically (`aria-invalid="true"`), bind inline recovery copy (`aria-describedby`), and move focus to the first invalid field or an accessible error summary. Preserve user input (and the last valid derived output in interactive calculators/filters) rather than silently wiping or clamping entries.
- **Status messages (`4.1.3`, AA).** Expose status via roles or properties so assistive technology can present it without moving focus. Test actual announcements, including repeated updates.
- **Time limits (`2.2.1`, A).** Avoid making a disappearing notification the sole way to read or act. For content-imposed deadlines, meet the [turn-off, adjustment or extension criteria](https://www.w3.org/WAI/WCAG22/Understanding/timing-adjustable.html) unless an exception applies. Pausing on hover alone is insufficient.

### Zoom, Reflow & Motion Safety
- **Reflow (`1.4.10`) & Resize (`1.4.4`):** Reflow cleanly at `320 CSS px` width without horizontal page scrolling (except genuinely 2D content like wide data tables or maps, scrolling inside their own contained region) and survive `200%` text scaling / Dynamic Type / HiDPI scaling without clipping or overlapping controls.
- **Zoom.** Preserve platform magnification and text sizing. Use scalable type and allow containers to grow.
- **Automatic content (`2.2.2`, A).** For nonessential information that starts automatically alongside other content, provide pause, stop or hide for moving, blinking or scrolling lasting over five seconds. For auto-updating information the same options or frequency control apply **without** a five-second threshold.
- **Interaction animation (`2.3.3`, AAA).** Users can disable nonessential motion animation triggered by interaction. This skill adopts that as a stricter safety gate and honors reduced-motion settings. Apply the [reduced-motion behavior](interaction-and-motion.md) when motion is in scope.

---

## 2. Web & CSS Production Ergonomics Checklist

High-value engineering details for web and web-hybrid stacks (skip for native mobile/desktop; use [platform-idioms.md](platform-idioms.md) instead):

- **Layout stability & flex/grid safety:** Put `min-width: 0` on flex children and `minmax(0, 1fr)` on CSS Grid tracks holding long strings or tables so content cannot blow out layouts. Use `width: 100%` (not `100vw`, which causes desktop scrollbar overflow), `min-height: 100dvh` (or `100svh` for fixed-height panes where address-bar resizing causes jitter), and `@container` queries inside reusable components.
- **Controls & state.** Use `<button>` for actions, `<a href>` for navigation and native inputs where possible. Match ARIA states to supported roles, e.g., `aria-pressed` for toggle buttons, `aria-selected` for tabs, `aria-expanded` for disclosures and `aria-current="page"` for navigation. Keep decorative overlays out of hit testing.
- **Keyboard & overlays.** Follow [APG patterns](https://www.w3.org/WAI/ARIA/apg/) for composite navigation, roving `tabindex` or `aria-activedescendant` and Escape. Avoid positive `tabindex`. For modals, prefer native `<dialog>` with `showModal()`. Custom dialogs need focus handling and background `inert` alongside `role="dialog"` and `aria-modal="true"`. Preserve visible `:focus-visible` outlines and allow for sticky chrome with scroll padding.
- **Transient content.** Associate a noninteractive tooltip via `aria-describedby` and `role="tooltip"`. Limit hover enhancements with `@media (hover: hover)` and test hybrid devices. Populate a pre-existing polite `role="status"` region for ordinary updates. Reserve alerts for urgent events. For timed notices, include `document.hidden` via `visibilitychange` among pause reasons.
- **Scroll & touch.** Consider `overscroll-behavior: contain` on nested scroll surfaces. Respect safe-area insets and preserve zoom and normal page scrolling. Scope any `touch-action` changes to the relevant control.
- **Text resize.** Keep viewport zoom enabled. Use scalable units and fluid wrapping or container queries with `rem` thresholds so wide windows can reflow with enlarged text. Check mobile input sizing (try at least `16px` to avoid unwanted focus zoom).
- **Dark mode & native widgets:** Declare `color-scheme: light dark` (or active scheme) on `<html>` so native scrollbars, form controls, and `<select>` menus match the theme; explicitly set `background-color` and `color` on `<select>`/`<option>` to prevent unreadable Windows dark-mode menus. Sync `<meta name="theme-color">` with page chrome.
- **Internationalization & RTL:** Set document `lang` and `dir`. Use CSS logical properties (`padding-inline`, `margin-block`, `inset-inline-start`, `text-align: start`) so layouts mirror cleanly in RTL. Wrap mixed-direction tokens (URLs, IDs, handles) in `<bdi>` and brand/code literals in `translate="no"`. Format dates, numbers, and currencies via `Intl.DateTimeFormat` / `Intl.NumberFormat`; construct translated sentences whole with plural rules instead of concatenating fragments.
- **URL state & unsaved edits:** Persist shareable UI state (tabs, active filters, sort order, search queries, pagination) in URL query params/routes so refresh, back-button, and link sharing work naturally. Warn before discarding unsaved form edits.
- **Performance & media:** Declare explicit `width`/`height` or `aspect-ratio` on images (preventing CLS); lazy-load below-the-fold media (`loading="lazy"`) and prioritize above-the-fold hero media (`fetchpriority="high"`). Virtualize or paginate large lists (`> 50–100` complex rows) or use `content-visibility: auto`. Avoid reading layout geometry (`getBoundingClientRect`, `offsetHeight`) inside tight loops.

---

## 3. Automated vs. Manual Accessibility Boundaries

Automated scans sample a subset of potential failures. Never infer conformance from a clean scan. Record executed checks separately from manual or assistive-tech work still needed.

| Automated Tools Can Verify | Requires Manual / Human / Assistive-Tech Verification |
| --- | --- |
| Presence of `alt`, `<label>`, `aria-label`, `lang`, `<main>` | Whether `alt` text, labels, headings, and error messages are clear and accurate |
| Solid/composited simple background contrast ratios | Contrast over gradients, photos, translucent overlays, and animated states |
| Presence of focusable elements & basic focus styles | Logical reading/Tab order, complete keyboard flows across overlays, focus restoration |
| Target geometry floors & `320px` overflow | Real-device touch ergonomics, single-pointer drag alternatives (`2.5.7`), cognitive load |
| Static DOM/tree semantics | Real VoiceOver / TalkBack / NVDA / JAWS / Orca announcements and live-region timing |
| Presence of reduced-motion rules | Visual comfort of motion, color-only meaning (`1.4.1`), redundant entry (`3.3.7`), auth ergonomics (`3.3.8`) |

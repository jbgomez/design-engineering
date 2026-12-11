# Platform-Native Idioms & Multi-Platform Ergonomics

Load this reference when designing, building, or reviewing **native mobile**, **native desktop**, **cross-platform**, or **specialized display** GUIs (skip for standard web-only tasks to keep context lean).

**Core Principle — Zero Cross-Platform Uncanny Valley:**
Share product identity, visual craft, and clear user journeys across platforms, while strictly honoring the **host platform's native idioms, input modalities, navigation grammar, and accessibility APIs**. Never ship a web-looking UI inside a native desktop or mobile app (e.g., fake web hamburger drawers on macOS, tiny web tap targets on iOS, hardcoded colors ignoring OS themes), and never import touch-only gestures onto pointer-first desktop software without discoverable pointer/keyboard affordances.

---

## 1. Native Mobile (iOS / SwiftUI / UIKit · Android / Jetpack Compose · React Native / Flutter)

- **Thumb-zone & touch-target ergonomics:**
  - Keep primary navigation and high-frequency actions within natural thumb reach (bottom tab bar, bottom sheets, lower-half primary controls); keep destructive or rare actions out of accidental tap zones.
  - Start with [Apple's default control size](https://developer.apple.com/design/human-interface-guidelines/accessibility) of `44×44 pt` on iOS and [Android’s recommended touch target](https://developer.android.com/guide/topics/ui/accessibility/views/apps-views) of at least `48×48 dp`. Check actual hit areas and spacing on device.
- **Platform-idiomatic navigation & overlays:**
  - Preserve native navigation stacks, including [iOS leading-edge back](https://developer.apple.com/documentation/uikit/uinavigationcontroller/interactivepopgesturerecognizer) and [Android predictive back](https://developer.android.com/guide/navigation/custom-back/predictive-back-gesture). Test completing and cancelling back in both reading directions. Keep custom drags clear of system gestures.
  - Adapt the top app bar and bottom navigation to available space, considering a navigation rail on tablets and foldables.
  - Prefer **sheets / bottom sheets** with clean drag-to-dismiss + visible close/cancel affordances over cramped centered web-style modals for pickers, filters, and focused sub-tasks.
  - Keep top-level tab bars focused (`3–5` peer destinations); never hide core destinations inside a buried hamburger drawer when tabs fit.
- **Safe areas, hardware cutouts & soft keyboard:**
  - Respect safe-area insets (status bar, notch / Dynamic Island, rounded display corners, home indicator, foldable hinges) on every screen and scroll view.
  - Handle soft-keyboard appearance gracefully: keep the active input and primary submit/next action visible above the keyboard, provide clear keyboard dismissal, and match keyboard type (`email`, `decimal`, `search`, action key label) to the field.
- **OS Typography, Contrast & Accessibility:**
  - Scale text and layouts cleanly with **Dynamic Type (iOS)** / **Font Scale (Android)** up to `≥ 200%` without clipping, overlapping, or truncating essential labels (reflow horizontal rows into vertical stacks at accessibility sizes).
  - Honor OS settings: Light/Dark appearance, Increase Contrast / Bold Text, Reduce Transparency, and Reduce Motion.
  - Expose accurate semantic roles, labels, values, hints, and logical swipe order to **VoiceOver** and **TalkBack**; group tightly related elements (e.g., label + value rows) into single coherent focusable nodes where appropriate.
- **Tactile craft & real-world mobile conditions:**
  - Use subtle, platform-standard haptics strictly for meaningful state events (selection detent, confirmation, warning/error, boundary) — never gratuitous vibration.
  - Design for flaky connectivity, backgrounding/resume, interruption recovery, and one-handed motion (avoid requiring pinpoint multi-finger gestures).

---

## 2. Native Desktop (macOS AppKit/SwiftUI · Windows WinUI/WPF · Linux Qt/QML/GTK · Electron/Tauri)

- **Native window & OS shell integration:**
  - Respect host window chrome, caption controls (macOS traffic lights top-left vs. Windows/Linux controls top-right, or tiling-WM frameless/minimal header conventions on Linux), titlebar density, and standard OS dialogs (file pickers, print, permissions, alerts).
  - Place application-wide actions in the **native menu bar** where expected (macOS global menu bar; Windows/Linux optional menu bar or compact header menu) rather than stuffing settings and File/Edit commands into web-style nav bars.
  - Follow platform dialog button conventions (e.g., trailing primary confirmation on macOS vs. platform-standard ordering on Windows/Linux/GTK) consistently with the host toolkit.
- **Pointer + power-keyboard duality:**
  - Every action reachable by mouse must be reachable cleanly by keyboard, with **platform-correct accelerators** (`⌘` on macOS vs. `Ctrl` on Windows/Linux), predictable `Tab`/`Shift+Tab` and Arrow-key traversal inside lists/trees/toolbars, `Esc` to cancel/dismiss, and `Enter`/`⌘Enter` to confirm.
  - Support desktop expectations: crisp hover feedback, rich right-click context menus (always mirroring visible or documented actions — never hiding critical actions *only* inside context menus), multi-select (`Shift`/`⌘`/`Ctrl`), Undo/Redo (`⌘Z`/`Ctrl+Z`), and drag-and-drop paired with menu/keyboard equivalents.
  - Provide a command palette / quick switcher (`⌘K`/`Ctrl+K`) in complex workspaces when scale earns it.
- **Window resizing, split panes & HiDPI scaling:**
  - Desktop users tile, snap, and resize windows constantly. Define sensible minimum window sizes, make sidebars/inspectors collapsible, persist user pane widths and window geometry, and ensure layouts degrade gracefully in half-screen or quarter-screen tiles.
  - Verify sharp rendering and zero clipping across **HiDPI and fractional display scaling** (`100%`, `125%`, `150%`, `200%`) and multi-monitor DPI transitions.
- **Live OS theme & visual cohesion:**
  - Follow live system light/dark mode, OS accent colors, system high-contrast / forced-colors modes, and native desktop theme palettes (e.g., GTK/Qt/desktop theme tokens on Linux) dynamically at runtime — never hardcode startup-only colors or strip system focus rings without an equally clear accessible replacement.
- **Desktop accessibility APIs:**
  - Expose complete native semantics (roles, names, descriptions, states, keyboard shortcuts, live announcements) via **NSAccessibility** (macOS), **UI Automation / UIA** (Windows), or **AT-SPI** (Linux).

---

## 3. Cross-Platform & Hybrid Apps (Flutter · React Native · Electron · Tauri · Multi-Surface Products)

- **Share truth, adapt conventions:** Share domain concepts, workflows, semantic color/type/spacing tokens, and brand character across targets — while adapting **navigation shell, shortcuts (`⌘` vs `Ctrl`), modal vs. sheet presentation, scroll physics, and OS file/share/notification bridges** to each host OS.
- **Never ship lowest-common-denominator chrome:** If a screen feels slightly wrong on every platform, identify the 2–3 adaptive seams (navigation shell, window/safe-area chrome, shortcut/modality mapping) and implement each natively rather than forcing one rigid layout everywhere.
- **Web-wrapped desktop apps (Electron / Tauri):** Remove web-browser artifacts that feel broken on desktop — disable accidental text selection on chrome/buttons (`user-select: none` on UI chrome while keeping document/data copyable), eliminate blank white flashes before dark theme loads, wire native menus/accelerators, respect `overscroll-behavior`, and avoid `100vh` scroll glitches.

---

## 4. Specialized Surfaces (TV / 10-Foot, Kiosk, Embedded, Wearables)

- **10-foot / TV / Controller UI:** Strict spatial directional focus (`D-pad` Up/Down/Left/Right) with unmistakable high-contrast focus framing, large legible type from viewing distance, minimal text density, and zero tiny hover-only controls.
- **Kiosk / Industrial / Automotive:** Large coarse-touch targets (gloved/moving hands), high contrast under direct glare, zero multi-step nesting, explicit idle/reset privacy hygiene, and unmistakable physical state feedback.
- **Wearables / Compact Displays:** Single glanceable datum or one immediate verb per screen, high-contrast dark surfaces where OLED efficiency matters, and zero dense forms.

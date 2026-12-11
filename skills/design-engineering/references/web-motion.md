# Web Motion Recipes

For browser-rendered surfaces only. Apply [interaction decisions](interaction-and-motion.md) first. Use existing primitives for positioning, focus, dismissal and semantics. Map illustrative variable names to project tokens. Keep the base styles usable with zero animation. For scripted effects, observe `matchMedia("(prefers-reduced-motion: reduce)")` changes, settle active effects and dispose listeners on teardown.

## Anchored entry without a mount timer

For a menu that becomes rendered on open, let the positioner own placement and animate an **inner** surface. Avoid competing with its positioning transform. Leave a centered dialog in place if the trigger has no spatial relationship to it.

```css
.menu-surface {
  transform-origin: var(--anchor-origin, center);
  transition: none;
}
@media (prefers-reduced-motion: no-preference) {
  .menu-surface {
    transition: transform var(--motion-quick) var(--ease-enter);
  }
  @starting-style {
    .menu-surface { transform: scale(0.98); }
  }
}
```

Resolve size and placement first. Near a corner, a CSS-anchored panel can shrink enough to fit without trying a better placement. For short content, try `inline-size: max-content` with a viewport-safe `max-inline-size`, wrapping and flip fallbacks. Check that the result is readable as well as onscreen.

Use the primitive's resolved origin for `--anchor-origin`. Otherwise, in a common unscaled coordinate space, subtract the final surface's top-left from the trigger center, clamp each coordinate to the surface bounds and set the resulting pixel pair before entry. Batch reads before writes. Recompute on placement or size changes and disconnect observers on teardown. If geometry is unreliable, skip the scale.

`@starting-style` supplies the starting presentation where supported. The base `transition: none` also cancels an active transition when the preference changes. A zero duration alone can leave it running. Focus and controls are available immediately. This entry-only version closes immediately, even mid-entry. For a reversible exit, use the next pattern. Check Escape during entry, placement flips at both edges, RTL, long labels and visible focus with motion off.

## Retarget instead of replaying

For a persistent control, keep the same node. Drive its visual endpoint from the real state (e.g., move a decorative thumb when the switch's checked state changes). Transition only the affected property between interpolable values under `no-preference`. A running CSS transition can retarget from its current value. Remounting or switching to `display: none` can cut it off. For a sheet, `translateY(100%)` travels one transform reference-box height. Account separately for gaps or shadows.

When explicit control is needed, use the Web Animations API on a dedicated visual layer.

1. Keep one animation handle per effect. For a true reversal of the same in-flight path, update the underlying endpoint and use `reverse()` if playback is headed the wrong way.
2. For a new target, read the displayed value once (e.g., `getComputedStyle(layer).transform`), invalidate and cancel the old handle, apply the new resting style and animate from the sample to that endpoint with `layer.animate()`. Use compatible coordinates and no competing CSS transition. This preserves position, with no guarantee of velocity continuity.
3. Leave resting styles in charge (no persistent fill). If observing `finished`, handle expected cancellation (`AbortError`), surface other errors and clear only the matching handle. Cancel on disposal or reduction. Skip animation if unavailable. Never gate focus, state or unlocking on `transitionend` or a promise.

Test rapid on/off/on and a third destination mid-flight. Check for jumps, stale callbacks, hidden focus or an overlay still intercepting clicks. With transitions disabled, the same final state must hold.

## Clip a decorative highlight

If a selection needs a continuous reveal, try a single indicator first. For a multicolor strip, place one decorative overlay across the row. In a shared border-box coordinate space, set `clip-path: inset(0 R 0 L)` where L is the selected item's left offset and R the distance from its right edge to the row's right edge. Supply lengths, update after reflow and retarget from the current inset. Use a static selected style for reduced motion or unsupported clipping.

Keep the real controls, labels and focus rings outside the clip. Prefer a pseudo-element. Any duplicated artwork must have no duplicate IDs, focus targets or handlers, stay out of the accessibility tree (`aria-hidden="true"` on purely decorative content) and ignore hit testing (`pointer-events: none`). Check contrast during travel, resize, switch rapidly and verify one keyboard and accessibility sequence. Disconnect measurements when done. Drop the effect if painting or readability suffers.

## Drag alongside scrolling

For a custom horizontal drag handle in a vertical scroller, test `touch-action: pan-y pinch-zoom` on the handle **before** contact. Check ancestor constraints and target browser support. Keep native scrolling and zoom elsewhere.

- Track the accepted `pointerId`, filter unrelated buttons and contacts, and use `setPointerCapture(id)` on a stable handle for movement outside its bounds. Capture alone cannot arbitrate scrolling. Keep taps distinct from drags and avoid a second activation from a trailing click.
- Update only the moving layer during tracking. Finish once on matching `pointerup`. On `pointercancel`, unexpected `lostpointercapture` or teardown, abort without committing. Clear active identity before releasing held capture so normal capture loss after release is harmless. Cancel pending frames and detach temporary listeners.
- Test a tap, diagonal scroll, second touch, off-handle release and cancellation during movement. Check non-drag alternatives and a reduced-motion release without momentum.

## Measure the bottleneck

Reproduce under realistic load. Inspect frame timing, long tasks, style recalculation, layout and paint. Try `transform` or `opacity` when they preserve layout intent. Neither CSS nor Web Animations guarantees compositing. If siblings must reflow, measure the actual size change. If dragging gets slower with list length, compare local writes against updating an inherited property high in the tree. Before adding blur to a crossfade, fix overlapping text or misaligned geometry. Keep blur or complex clipping only for a visible benefit that survives device profiling.

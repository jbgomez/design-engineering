# Interaction & Motion

Start with the nearest working example in the product. Check the platform control, component contract, motion tokens and approved context. Preserve familiar input, navigation and accessibility behavior. Use the [accessibility gates](accessibility-and-ergonomics.md) alongside the relevant sections below.

## Decide what needs to change

What should the user understand immediately? Try the static result first. Keep movement when it makes a change easier to follow, connects cause to effect or gives an occasional expressive moment appropriate emphasis. Drop decoration that competes with the next task.

- **Repetition.** Judge frequency from the workflow, including bursts and key repeat. Keep row selection immediate while someone scans a queue. An occasional shortcut opening a detail pane may benefit from a brief cue showing where the pane came from. Input device alone tells you little about frequency.
- **Press and selection.** Acknowledge contact immediately with the platform pressed state, fill or inset. Clear on release or cancellation. A small scale change can suit a standalone button if the hit area, label and focus stay stable. Skip it on dense rows or precision targets. Show committed selection separately with a persistent mark and programmatic state.
- **Pending work.** Reflect acceptance promptly, keep the label and footprint stable, expose progress or busy state and guard only against genuinely duplicate submissions. Avoid flashing a spinner on fast results. Preserve cancellation and recovery, and distinguish optimistic feedback from confirmed success.
- **Timing.** Reuse one timing family for related controls. Without project guidance, try 100–200 ms for light feedback or 150–300 ms for a panel, then tune to actual travel, repetition and time to next input. A quick start and gentle settle can acknowledge input, acceleration can carry a departing surface away, and even pacing can show elapsed time. Shorten exits when the next action needs the space.

## Explain space and order

- Connect menus and popovers to their trigger at the **resolved** placement, including after a flip. A centered unanchored dialog can appear in place. Align a sheet's entry edge, dismissal and reverse gesture. Let host navigation and reading direction govern forward/back. Preserve physical directions where they carry meaning.
- Use current bounds and available space. Recheck after resizing, text scaling or late content. Keep a stable landmark through changes of size or destination.
- Identify the main change, supporting cues and what stays still. Move a panel and its contents together. If removing a chip, let siblings close the gap while it leaves when that keeps targets predictable.
- Sequence only to communicate order, such as a cause followed by its result. Overlap where readable. Budget the **last finish** (`max(start delay + duration)` across items). Cap the number of delayed groups regardless of list length, skip repeat entrances and avoid adding child delays after a parent entrance. Never delay a focusable control's visibility or block a visible action.

## Preserve state through interruptions

1. Separate desired state, presented position and any pending operation. On input, update the accepted state, semantics, focus and hit testing together. Allow dismissal during entry. Keep modal containment until logically closed. Transfer focus before retiring a focused subtree. A departing visual must neither trap input nor expose a second set of controls.
2. Retarget from the current presentation. Prefer a native state transition for simple reversals, a platform animation handle for seeking or explicit cancellation, and a velocity-aware spring for momentum. Use keyframes or a timeline for staged motion with an explicit reverse, cancel or rebase path. Check what the chosen driver actually preserves.
3. Invalidate the prior run before replacing it. Cancel its scheduled steps and ignore stale completions by run and target identity, including late data for a different selection. Keep real operation results consistent with the data model. An old exit must never close a reopened panel or steal focus.
4. Ensure correct final state even if no animation starts or finishes. On removal, unmount or preference change, clear obsolete timers, listeners, observers and animation handles. When deleting motion, also remove hidden starting states, delayed unlocks and duration-based test waits. Check for exposed layout jumps.

**Reduced motion.** Follow the platform preference and any stricter product setting, including changes mid-run. Settle to the intended state, drop nonessential travel, zoom, bounce, parallax, loops and stagger. Use an instant change or a gentle fade if helpful. Preserve essential direct tracking, readable progress and static cues. For an explanatory sequence, offer discrete steps.

## Direct manipulation

- Prefer an existing recognizer. Decide which axis and region it owns alongside scrolling, nested controls, zoom and system gestures. Track one initiating contact. Ignore extra contacts or cancel for a higher-priority gesture. Never silently switch fingers.
- On grab, stop any settle at the visible position and preserve the grab offset. Track functional movement directly, reserving smoothing for decoration. Drive related cues from the same bounded progress. Resist overshoot where useful or clamp at precise limits.
- Prefer platform release velocity. Project movement onto the intended axis, positive toward dismissal. If estimating velocity, use signed displacement / elapsed time over recent samples (try the last 80 ms including release, converting time to seconds for logical units/s). Reset on reversal. Treat a pause, insufficient samples or zero elapsed time as zero velocity.
- Compare signed progress against available travel. For a reversible dismissal, accept sufficient forward travel or a deliberate forward flick beyond tap tolerance. A decisive reversal toward open should cancel a pending dismissal. Tune on real devices. Settle from the current position with compatible velocity units. On cancellation, restore a valid state without committing. Release ownership and clear samples on every end path.
- Provide discoverable equivalents such as Close or Move up/down. Verify both keyboard operation and single-pointer use without dragging.

## Transient feedback

**Tooltips.** Delay the first hover to avoid accidental activation. After opening, let adjacent targets in the same group switch immediately during a short grace period. Cancel stale openings and reset on leaving the group. Show promptly on keyboard focus, keep focus on the trigger, allow travel onto the tooltip and support Escape without immediate reopening. Use a disclosure for interactive content. Keep essentials accessible on touch without hover.

**Notifications.** Announce meaningful updates once without stealing focus. Keep errors and actions available until resolved or provide an equivalent persistent destination. For optional timed notices, allow reading time and pause the remaining time during hover, focus, dragging or app inactivity. Resume only after all pause reasons clear. Cancel on replacement or disposal. Never silently extend a real service deadline.

When verifying a change, run the affected [interaction checks](review-and-verification.md) with and without motion.

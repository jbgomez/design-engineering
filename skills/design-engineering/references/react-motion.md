# React + Motion on the Web

Use only in a React web project already using Motion. Check the installed version, local wrappers and motion tokens first. Prefer an existing component's lifecycle. Skip presence machinery for a simple state change on a persistent node.

## Removing a chip while its neighbors close the gap

1. On removal, choose the next focus destination if the chip held focus (next chip, previous chip or the input). Transfer focus before retiring the control. Commit the data change independently of playback.
2. If an exit helps track the change, keep [`AnimatePresence`](https://motion.dev/docs/react-animate-presence) mounted **outside** the changing list items. Key direct children by stable item ID. Use `initial={false}` to skip first-render entrances. Consider `mode="popLayout"` for immediate sibling reflow, with a positioned parent and a ref to each item’s actual DOM node. Check ref forwarding on custom children.
3. Motion can retain exiting nodes. Within the child, use `useIsPresent()` to make the outgoing subtree `inert` and stop hit testing once focus is safe. If that handoff is unreliable, remove the control immediately and animate only a decorative layer. Never wait for `onExitComplete` to restore operability or mutate the list.
4. Respect [`MotionConfig reducedMotion="user"`](https://motion.dev/docs/react-motion-config) or stricter policy. It can leave opacity and color animations running. Use `useReducedMotion()` to skip unnecessary fades, delays and sequencing too. Stop imperative controls and unsubscribe in effect cleanup. Guard against a late completion after undo or unmount.

**Check** by removing the focused chip, immediately undoing and removing another. Repeat under reduced motion. Verify order, a single accessible control per item, focus and no delayed deletion.

## When frames drop

Profile before changing drivers. If drag samples rerender the list, keep continuous position in a [motion value](https://motion.dev/docs/react-motion-value) and commit discrete outcomes to React state. Compare frame traces during navigation and with long content. Check the installed release against [Motion's performance guidance](https://motion.dev/docs/performance) before rewriting transform shorthands. Acceleration varies by engine, version and effect.

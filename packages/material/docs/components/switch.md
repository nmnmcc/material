---
title: Switch
description: Switches turn a single setting on or off, taking effect at once.
category: Selection
module: Switch
demo: switch
order: 3
---

# Switch

`Switch` is a component built on the kit's headless `Switch`. Your component
owns `checked` and receives `onToggle(checked)` from a press, a key or a drag
of the handle. The switch keeps only what it needs to animate and follow a
drag.

::Example{id="switch/basic"}

## Icons

`icons` puts an icon in the handle: `"none"` (the default), `"selected"` for a
check while on, or `"both"` for a check while on and a cross while off.
`selectedIcon` and `unselectedIcon` swap the glyphs.

::Example{id="switch/icons"}

## Labels and forms

With `label`, the switch is drawn inside a `<label>` with the text before the
track, so a click on the text toggles it. Without one, pass `ariaLabel`. A
switch with a `name` submits `value` while on, or `uncheckedValue` while off;
`required: true` blocks the form while it is off.

## Behaviour

- A changed `checked` sends the handle across the track, stretching as it
  goes. Dragging the handle past the middle and letting go reports the new
  value; a drag that ends where it began reports nothing.
- `disabled: true` dims the switch and ignores presses; `readOnly: true`
  keeps it focusable but ignores presses and drags.
- Sibling switches need distinct keys: `key`, `id`, `name`, `label` or
  `ariaLabel` serves.

## Accessibility

- The switch is a `<button role="switch">` with `aria-checked`, named by
  `label` or `ariaLabel`.
- The touch target is 48dp tall over the whole track.

| Keys                     | Action                   |
| ------------------------ | ------------------------ |
| :Kbd[Space], :Kbd[Enter] | Toggle the switch        |
| :Kbd[Tab]                | Move to the next control |

## Best practices

- Use a switch for a setting that applies immediately. For a choice that is
  confirmed later, such as in a form with a submit button, use a checkbox.
- Name the setting, not the state: "Wi-Fi", not "Turn Wi-Fi on".
- Use `icons: "both"` when the on and off states must be told apart without
  color.

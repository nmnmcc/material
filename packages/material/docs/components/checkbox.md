---
title: Checkbox
description: Checkboxes select any number of options from a set, or turn one option on or off.
category: Selection
module: Checkbox
demo: checkbox
order: 1
---

# Checkbox

`Checkbox` is a view function built on the kit's headless `Checkbox`. It keeps
no state: your component owns `checked` (and `indeterminate`) and receives
`onToggle(checked)` with the value to store.

::Example{id="checkbox/basic"}

## States

Besides checked and unchecked, `indeterminate: true` shows a bar, for a
checkbox that stands for a partly ticked set. `error: true` takes the error
colors and sets `aria-invalid`; `disabled: true` dims the box and ignores
presses. The mark morphs between the tick and the bar.

::Example{id="checkbox/states"}

## Labels

With `label`, the checkbox is drawn inside a `<label>` with the text after
the box, and a click on the text toggles it. Without one, pass `ariaLabel`, or
name the checkbox from your own markup through its `id`.

```ts
Checkbox(h, {
  ariaLabel: "Select row",
  checked: row.selected,
  onToggle: (checked) => ToggledRow({ id: row.id, checked })
})
```

## Groups

`CheckboxGroup` shares one list of ticked values among its members, stacked in
a column. A member is a `Checkbox` with a `value`; the group decides whether
it shows ticked, and reports the whole new list through `onUpdate`. A
`Checkbox` with `parent: true`, given `allValues`, ticks all members, none,
or brings back the last mix; it shows indeterminate while only some are
ticked.

::Example{id="checkbox/group"}

## Forms

A checkbox with a `name` submits `value` while ticked, or `uncheckedValue`
while not, through a hidden input. `required: true` blocks the form's
submission while it is unticked. Inside a group, each ticked member submits
its `value` under its own `name` or the group's.

## Behaviour

- The checkbox never changes on its own: it shows what you pass. Store the
  value from `onToggle`, or from the group's `onUpdate`.
- In a group, the members' `checked` is ignored: the group's `value` decides.
- Sibling checkboxes need distinct `key`s when they have no other identity.

## Accessibility

- The checkbox is a `<button role="checkbox">` with `aria-checked`, which is
  `mixed` while indeterminate.
- The `label` is its accessible name; without one, `ariaLabel` is required.
- `CheckboxGroup` takes a `label`, the group's accessible name. A parent
  checkbox points at its members with `aria-controls`.
- The touch target is 48dp around the 18dp box.

| Keys        | Action                   |
| ----------- | ------------------------ |
| :Kbd[Space] | Toggle the checkbox      |
| :Kbd[Tab]   | Move to the next control |

:Kbd[Enter] does not toggle a checkbox, as on a native one.

## Best practices

- Use checkboxes for options that are independent, or for a list where any
  number can be picked. For one of several, use radio buttons.
- For a setting that takes effect at once, prefer a switch.
- Keep labels short and positive: "Send me updates", not "Don't send me
  updates".

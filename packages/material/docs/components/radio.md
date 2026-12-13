---
title: Radio button
description: Radio buttons pick exactly one option from a set that is shown in full.
category: Selection
module: Radio
demo: radio
order: 2
---

# Radio button

`RadioGroup` is a component built on the kit's headless `RadioGroup`. Your
component owns the picked `value` (or `null` when nothing is picked) and
receives `onPick(value)` when a radio is clicked or reached with the arrow
keys. The group itself only remembers whether focus is inside it.

::Example{id="radio/basic"}

## Items

`items` lists the radios in order. Each has a `value`, a visible `label` (or
`ariaLabel` when it has none) and may be `disabled`. Sibling groups need
distinct keys: `key`, `name`, `labelledBy` or `label` serves.

## Layout, errors and forms

`orientation: "horizontal"` lays the radios out in a wrapping row instead of
a column. `error: true` takes the error colors and sets `aria-invalid` on the
group. `required: true` blocks a form's submission while nothing is picked,
and `name` submits the picked value. `readOnly` keeps the radios focusable but
stops them from picking.

::Example{id="radio/horizontal"}

## Radios in your own layout

For radios scattered through a layout of your own, such as one per row of a
table, draw the kit `RadioGroup` yourself and place a `Radio` for each option
with the group's parts:

```ts
import { RadioGroup as KitRadioGroup } from "effect/ui/kit"
import { Radio } from "@nmnmcc/material/Radio"

KitRadioGroup(h, {
  props: { value: model.plan, items: plans.map((plan) => ({ value: plan.id })) },
  onEmit: { Picked: ({ value }) => PickedPlan({ plan: value }) },
  view: (group) =>
    group
      .root(h.div.attr("aria-label", "Plan"))
      .children(plans.map((plan) => Radio(h, group, { value: plan.id, label: plan.name })))
})
```

## Accessibility

- The group is a `role="radiogroup"` element named by `label` (or by the
  element `labelledBy` points at); each radio is a `<button role="radio">`
  with `aria-checked`.
- The group is one tab stop: the picked radio, or the first one when none is
  picked. With nothing picked, :Kbd[Shift+Tab] enters on the last radio.
- The arrow keys skip disabled radios and are swapped in right-to-left
  layouts.

| Keys                              | Action                                 |
| --------------------------------- | -------------------------------------- |
| :Kbd[ArrowDown], :Kbd[ArrowRight] | Move to the next radio and pick it     |
| :Kbd[ArrowUp], :Kbd[ArrowLeft]    | Move to the previous radio and pick it |
| :Kbd[Space]                       | Pick the focused radio                 |
| :Kbd[Tab]                         | Leave the group                        |

## Best practices

- Use radio buttons when the user must see every option at once; for a long
  list, use a menu or a select field.
- Pick a sensible default when there is one; leave the group empty only when
  no answer is better than a wrong one.
- To turn one option on or off, use a checkbox or a switch, not a single radio.

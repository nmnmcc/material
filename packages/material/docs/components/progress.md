---
title: Progress indicators
description: Linear and circular progress indicators show how far a task has come, or that it is running.
category: Communication
module: Progress
demo: progress
order: 2
---

# Progress indicators

`LinearProgress` and `CircularProgress` are view functions on the kit's
`Progress`: your component owns `value` and the indicator draws it. Pass
`value: null` while you cannot tell how far the task has come. They send no
messages.

::Example{id="progress/basic"}

## Linear

A linear indicator fills the width it is given. `variant: "wavy"` draws the
Expressive wave, which flattens near the start and the end of a determinate
indicator; `thickness: 8` makes it thicker. A determinate one ends in a stop
indicator, the dot at the end of the track; `stopIndicator: false` leaves it
out.

::Example{id="progress/linear"}

## Circular

A circular indicator is 40dp (48dp wavy) and takes the same `variant` and
`thickness`. Inside another component, such as a button, leave out the track
with `showTrack: false`. The custom properties `--md-progress-size`
(24dp to 240dp) and `--md-progress-color`, set on the indicator or any
ancestor, resize it and recolor the active indicator.

::Example{id="progress/circular"}

```ts
h.span
  .style({ "--md-progress-size": "24px", "--md-progress-color": "var(--md-sys-color-on-primary)" })
  .children(CircularProgress(h, { label: "Saving", value: null, showTrack: false }))
```

## Range and value text

`value` runs from `min` to `max`, 0 and 100 by default, so you can pass your
own units, such as bytes sent of a total. Assistive technology reads the
percentage unless you give `valueText`:

```ts
LinearProgress(h, {
  label: "Uploading",
  value: model.sent,
  max: model.total,
  valueText: `${model.sent} of ${model.total} bytes`
})
```

## Behaviour

- A change of `value` animates over 500ms; the wave's amplitude eases in and
  out as the value enters and leaves the middle of the range.
- An indeterminate indicator loops until you give it a value.
- When a view draws more than one indicator, give each its own `key`.
- With reduced motion, changes are instant and the wave does not travel.

## Accessibility

- The root has `role="progressbar"` with `aria-valuemin`, `aria-valuemax`
  and `aria-valuenow`; `aria-valuenow` is left out while indeterminate.
- `label` is required: it names the indicator for assistive technology and
  is not shown.
- Indicators are not focusable and take no keys.

## Best practices

- Show a determinate indicator whenever you know the progress.
- Name what is loading ("Uploading photos"), not just "Loading".
- Keep one indicator per task: several at once read as noise.
- For short waits of unknown length, a `LoadingIndicator` reads better.

---
title: Slider
description: Sliders pick a value or a range from a continuous or stepped scale.
category: Selection
module: Slider
demo: sliders
order: 5
---

# Slider

`Slider`, `CenteredSlider` and `RangeSlider` are components built on the kit's
headless `Slider`, which owns the pointer, the keys and which handle is
pressed. Your component owns the value: it receives `onMove(value)` for every
step of a drag or key press, and `onCommit(value)` once the change is done.
Each slider needs a stable `key`.

::Example{id="slider/basic"}

## Sizes and icons

`size` sets the track's thickness: `extraSmall` (16dp, the default), `small`
(24dp), `medium` (40dp), `large` (56dp) and `extraLarge` (96dp). From
`medium` up, a standard slider can show an inset `icon` at the start of the
track; the smaller sizes leave it out. `orientation: "vertical"` runs the
track from bottom to top.

::Example{id="slider/sizes"}

## Discrete sliders

`step` sets the increment (`1` by default); `stops: true` draws a stop at
every step, for a slider with a few meaningful values. `valueIndicator: true`
shows the value above the handle while it is dragged or focused from the
keyboard, and `valueText` formats that value for the indicator and for screen
readers.

::Example{id="slider/discrete"}

## Range and centered sliders

`RangeSlider` has two handles and the active track between them; its `value`
is a pair, `label` names the group and `handleLabels` names each handle.
`minStepsBetweenValues` keeps the handles apart. `CenteredSlider` draws the
active track from the middle of the range to the handle, for values either
side of a default, such as a balance.

::Example{id="slider/range"}

## Behaviour

- The slider shows the value you pass. Store the value from `onMove` to
  follow the handle; use `onCommit` for work that should run once, such as
  saving.
- Values land on multiples of `step` from `min`, within `min` and `max`
  (`0` and `100` by default).
- A handle narrows while it is pressed or focused from the keyboard.
- `disabled: true` dims the slider and sends nothing. `name` gives each
  handle's input a form field name.

## Accessibility

- Each handle is a native range input named by `label` (or `handleLabels`),
  with `aria-valuetext` from `valueText`. A range slider's group is named by
  its `label`.
- Each handle has a 48dp touch target.

| Keys                                     | Action                                   |
| ---------------------------------------- | ---------------------------------------- |
| :Kbd[ArrowRight], :Kbd[ArrowUp]          | Increase by one `step`                   |
| :Kbd[ArrowLeft], :Kbd[ArrowDown]         | Decrease by one `step`                   |
| :Kbd[PageUp], :Kbd[PageDown]             | Increase or decrease by `largeStep` (10) |
| :Kbd[Shift] or :Kbd[Space] with an arrow | Move by `largeStep`                      |
| :Kbd[Home], :Kbd[End]                    | Move to the minimum or maximum           |
| :Kbd[Tab]                                | Move to the next handle                  |

## Best practices

- Use a slider where an approximate value is fine and the scale is easy to
  see; for an exact number, pair it with a text field or use the text field
  alone.
- Give the value a unit with `valueText` ("40%", "$20"), so screen readers
  announce it.
- Turn on `valueIndicator` for discrete sliders, where the exact value
  matters.

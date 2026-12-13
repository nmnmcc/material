---
title: Buttons
description: Buttons start an action. Five colors, five sizes, round or square, and a toggle form.
category: Actions
module: Button
demo: buttons
order: 1
---

# Buttons

`Button` is a view function: it keeps no state. Your component owns whatever
the button shows and receives a message when it is pressed.

::Example{id="button/basic"}

## Colors

Choose the color by emphasis: `filled` for the single most important action of
a screen, `tonal` and `elevated` for strong secondary actions, `outlined` for
alternatives, and `text` for the least prominent ones, such as in dialogs.

::Example{id="button/colors"}

## Sizes and shapes

`size` runs from `extraSmall` (32dp) to `extraLarge` (136dp); `small` (40dp)
is the default. Buttons are round; `shape: "square"` gives the square form,
which a group of buttons can mix. The two smallest sizes keep a 48dp touch
target around the visible button.

::Example{id="button/sizes"}

## Toggle buttons

`ToggleButton` adds a selected state. The caller owns `selected` and receives
`onToggle(selected)` with the value to store, so the button never disagrees
with your model. Selected, the shape swaps between round and square and the
icon fills.

::Example{id="button/toggle"}

## Links

`LinkButton` draws the same button as an `<a>`: use it when the action is
navigation, so the browser's link behaviour (open in a new tab, copy the
address) keeps working.

```ts
LinkButton(h, { label: "Read the guide", href: "/guides/getting-started", color: "text" })
```

## Disabled

`disabled: true` removes the button from the tab order and ignores presses.
`softDisabled: true` keeps it focusable and announced as disabled, for a
button whose reason should stay discoverable by keyboard.

## Accessibility

- The label is the accessible name; a button without visible text needs a
  label all the same.
- A toggle reports `aria-pressed`.

| Keys                     | Action                         |
| ------------------------ | ------------------------------ |
| :Kbd[Enter], :Kbd[Space] | Press the button, or toggle it |
| :Kbd[Tab]                | Move to the next control       |

## Best practices

- One `filled` button per screen at most: it marks the primary action.
- Keep labels short and start with a verb: "Save", "Add to cart".
- Do not use a button for navigation: use `LinkButton`.

---
title: Icon buttons
description: Icon buttons start a common action with a single icon. Four colors, five sizes, three widths, and a toggle form.
category: Actions
module: IconButton
demo: icon-buttons
order: 2
---

# Icon buttons

`IconButton` is a view function: it keeps no state. Your component owns
whatever the button controls and receives a message when it is pressed.
An icon carries no text, so every icon button takes an `ariaLabel`.

::Example{id="icon-button/basic"}

## Colors

`standard` has no container and suits toolbars and dense rows of actions.
`filled`, `tonal` and `outlined` add a container, in decreasing emphasis,
for an icon button that stands on its own.

::Example{id="icon-button/colors"}

## Sizes, widths and shapes

`size` runs from `extraSmall` (32dp) to `extraLarge` (136dp); `small` (40dp)
is the default, and the two smallest sizes keep a 48dp touch target around
the visible button. `width` makes a button `narrow` or `wide` beside the
`default` square footprint, which helps one action stand out in a group.
Buttons are round; `shape: "square"` gives the square form.

::Example{id="icon-button/sizes"}

## Toggle icon buttons

`ToggleIconButton` adds a selected state. The caller owns `selected` and
receives `onToggle(selected)` with the value to store. Selected, the icon
fills, or becomes `selectedIcon` when the two states need different
symbols, and the shape swaps between round and square.

::Example{id="icon-button/toggle"}

## Links

`LinkIconButton` draws the same button as an `<a>`, for an icon that
navigates. Disabled, it drops its `href`.

```ts
LinkIconButton(h, { icon: "help", ariaLabel: "Help", href: "/help" })
```

## Disabled

`disabled: true` removes the button from the tab order and ignores presses.
On `IconButton`, `softDisabled: true` keeps it focusable and announced as
disabled, for a control that is busy rather than unavailable.

## Accessibility

- `ariaLabel` is the accessible name. Name the action ("Delete", "Next
  track"), not the icon ("Trash can").
- A toggle reports `aria-pressed`. Its name stays the same in both states,
  so `selectedIcon` changes only what is seen.

| Keys                     | Action                         |
| ------------------------ | ------------------------------ |
| :Kbd[Enter], :Kbd[Space] | Press the button, or toggle it |
| :Kbd[Tab]                | Move to the next control       |

## Best practices

- Use an icon button only where the icon is widely understood; otherwise
  use a `Button` with a label.
- Do not change `ariaLabel` with the toggle state: `aria-pressed` already
  says whether it is on.
- Keep the icon buttons of one row in one size and color.

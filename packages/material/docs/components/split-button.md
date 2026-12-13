---
title: Split buttons
description: Split buttons pair a main action with a menu of related actions.
category: Actions
module: SplitButton
demo: split-buttons
order: 7
---

# Split buttons

`SplitButton` is a view function: it keeps no state. The caller owns
whether its menu is `open` and stores what `onOpenChange` asks for; the
leading button sends `onPress`, and picking an item sends `onPick` with the
item's `value`.

::Example{id="split-button/basic"}

## Colors and sizes

`color` is `filled` by default, or `tonal`, `elevated` or `outlined`, as
for `Button`. `size` runs from `extraSmall` (32dp) to `extraLarge` (136dp),
`small` by default. Hovered and pressed, the inner corners grow; while the
menu is open the trailing button turns round.

::Example{id="split-button/colors"}

## Behaviour

- `onOpenChange(true)` arrives when the trailing button is pressed,
  `onOpenChange(false)` on Escape, Tab, a press outside or a pick. Store
  the value; the menu shows only while `open` is `true`.
- A pick sends `onPick` and `onOpenChange(false)`.
- `disabled: true` disables both buttons.
- Give each split button a `key` when several share one view, so their
  menus stay apart.

## Accessibility

- The label names the leading button. `menuLabel` names the trailing one,
  which has `aria-haspopup="menu"` and `aria-expanded`; the menu's items
  are `menuitem`s.

| Keys                     | Action                                         |
| ------------------------ | ---------------------------------------------- |
| :Kbd[Enter], :Kbd[Space] | Press the action; open the menu; pick the item |
| :Kbd[↓], :Kbd[↑]         | Open the menu, or move between its items       |
| :Kbd[Home], :Kbd[End]    | First or last item                             |
| :Kbd[Escape]             | Close the menu                                 |
| :Kbd[Tab]                | Close the menu and move to the next control    |

## Best practices

- Put the most common action on the leading button, and variations of it in
  the menu ("Send", then "Schedule send").
- Keep `menuLabel` specific: "More send options" rather than "More".
- Use a `Button` when there is nothing to put in the menu.

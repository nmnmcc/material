---
title: FAB & extended FAB
description: The floating action button holds the most important action of a screen, as an icon or with a label.
category: Actions
module: Fab
demo: fab
order: 3
---

# FAB & extended FAB

`Fab` and `ExtendedFab` are view functions: they keep no state. Your
component receives `onPress` when one is pressed, and owns whether an
extended FAB is expanded. Place the button yourself, usually 16dp from the
bottom end corner of the screen.

::Example{id="fab/basic"}

## Colors

`primaryContainer` is the default. `secondaryContainer` and
`tertiaryContainer` give a FAB less contrast with its surroundings;
`primary`, `secondary` and `tertiary` give it more. `surface` remains for
older designs but is no longer recommended.

::Example{id="fab/colors"}

## Sizes

A FAB is `default` (56dp), `medium` (80dp) or `large` (96dp). Pick the
larger sizes on wide windows or where the action is the main purpose of the
screen. `small` (40dp) is kept for older designs and is no longer
recommended.

::Example{id="fab/sizes"}

## Extended FAB

`ExtendedFab` adds a label, which is also its accessible name. Its sizes are
`small` (56dp, the default), `medium` (80dp) and `large` (96dp); the icon is
optional.

::Example{id="fab/extended"}

## Collapsing

An extended FAB with an icon can collapse: `expanded: false` animates the
label's width away until the button is the FAB of its size. Collapse it
while the content scrolls and expand it again when scrolling stops or goes
back up.

::Example{id="fab/collapse"}

## Behaviour

- Both are stateless. `expanded` is a value you store; only an extended FAB
  with an `icon` accepts `expanded: false`.
- `filled` is `true` by default: FAB icons use the filled style.
- `type: "submit"` makes the button submit its form.

## Accessibility

- A FAB is named by `ariaLabel`; an extended FAB by its label, which stays
  in the accessibility tree while collapsed, so the name never changes.

| Keys                     | Action                   |
| ------------------------ | ------------------------ |
| :Kbd[Enter], :Kbd[Space] | Press the button         |
| :Kbd[Tab]                | Move to the next control |

## Best practices

- One FAB per screen, for its primary action.
- Make it a constructive action such as "Compose" or "Create", not a
  destructive or minor one.
- Use a `FabMenu` when the primary action has a few related forms.

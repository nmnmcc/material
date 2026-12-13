---
title: Navigation drawer
description: Destinations in a 360dp sheet beside the content or over it, grouped in sections with headers.
category: Navigation
module: NavigationDrawer
demo: navigation-drawer
order: 6
---

# Navigation drawer

`NavigationDrawer` is a view function. You own the current destination
(`value`) and, for a modal drawer, whether it is open. Destinations drawn as
buttons send `onSelect(value)`; links are followed by the browser or your
router.

::Example{id="navigation-drawer/basic"}

:::Callout{tone="note"}
Material 3 Expressive replaces the drawer with the expanded `NavigationRail`.
The drawer remains for apps that keep the baseline layout.
:::

## Sections and items

`headline` titles the drawer. `sections` group destinations, divided by a
line, each under an optional `header`. Destinations are those of
`NavigationBar`; in the drawer a string `badge` is drawn as trailing text,
such as an unread count, and `badge: true` as a dot. `icons: false` draws the
items without icons.

## Modal

`modal` opens the drawer over the page, with a scrim. Store `open` in your
Model; the drawer asks to close with `onRequestClose` on :Kbd[Escape], a press
on the scrim or a swipe toward its edge. Close it yourself when a destination
is picked.

::Example{id="navigation-drawer/modal"}

`modal.direction: "rtl"` makes the swipe follow a right-to-left layout. On
closing, focus returns to where it was; `modal.finalFocus: false` leaves it to
you, to move it into the section that was opened.

## Accessibility

- The drawer is a `<nav>` landmark named by `label`; each section's list is
  named by its `header`.
- The current destination has `aria-current="page"`. A badge's `badgeLabel`
  (or its text) is read after the label; the drawn badge is hidden.
- Every destination is a tab stop. Between link destinations :Kbd[ArrowDown]
  and :Kbd[ArrowUp] move too, stopping at the ends.
- An open modal drawer is a modal dialog: focus moves into it and stays there
  until it closes.

| Keys                           | Action                                        |
| ------------------------------ | --------------------------------------------- |
| :Kbd[Tab]                      | Move to the next destination                  |
| :Kbd[ArrowDown], :Kbd[ArrowUp] | Move to the next or previous link destination |
| :Kbd[Enter], :Kbd[Space]       | Select the focused destination                |
| :Kbd[Escape]                   | Ask a modal drawer to close                   |

## Best practices

- Use a standard drawer in expanded windows, where it can stay open beside the
  content, and a modal one in smaller windows.
- Group related destinations in sections; keep headers short.
- Keep labels short; long ones are cut off with an ellipsis.

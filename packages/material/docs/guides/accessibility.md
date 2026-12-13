---
title: Accessibility
description: What the components guarantee for assistive technology and keyboards, and what your app must still do.
order: 6
---

# Accessibility

Each component follows the WAI-ARIA Authoring Practices pattern for its kind:
the roles and states, the keyboard support and the focus management. Most of
it comes from the headless components of `effect/ui/kit`, which the library
styles. An accessible app still needs a few things only you can provide: names,
structure, and focus and announcements around your own changes.

## What the library does

- **Roles and states.** A switch is `role="switch"` with `aria-checked`; a
  toggle button reports `aria-pressed`; tabs, menus, radio groups, listboxes,
  sliders and dialogs carry their roles and the states that go with them; the
  current navigation destination has `aria-current="page"`.
- **Keyboard.** Every control works from the keyboard. Composite widgets
  (tabs, toolbars, button groups, chip sets, segmented buttons, radio groups,
  interactive lists) are one tab stop, with the arrow keys, :Kbd[Home] and
  :Kbd[End] inside; menus add typeahead. Each component page lists its keys.
- **Focus.** Dialogs, modal sheets and drawers move focus in, keep it inside
  and return it to where it was when they close. Menus and search move focus
  to their first item or input and back.
- **Focus indicator.** Keyboard focus shows a 3px outline in the `secondary`
  role, 2px outside the component's shape; pointer focus shows none.
- **Touch targets.** Controls smaller than 48 × 48 pixels have an invisible
  target of that size around them.
- **Decorative parts.** Icons, ripples, touch targets and unlabeled shapes
  are hidden from assistive technology.
- **Live regions.** The snackbar area is a polite live region named
  "Notifications"; search announces how many suggestions it has; reordering a
  list from the keyboard announces each move.
- **Preferences.** Reduced motion, forced colors and the system's contrast
  setting are honoured (see [Motion](./motion.md) and [Theming](./theming.md)).

## Names

A control's accessible name comes from its visible label. Where a component
has no visible text, it takes a name option, and you must pass one:

```ts
IconButton(h, { icon: "delete", ariaLabel: "Delete draft", onPress: Message.ClickedDelete() })
Fab(h, { icon: "edit", ariaLabel: "Compose", onPress: Message.ClickedCompose() })
Switch(h, { ariaLabel: "Airplane mode", checked: model.airplane })
Tabs(h, { label: "Account sections", value: model.tab, tabs })
```

- Name a group as well as its items: tab lists, toolbars, button groups and
  navigation take a `label` or `ariaLabel` that tells which list it is.
- A badge adds to the name of what it sits on: pass a `label` such as
  `"3 unread messages"`, otherwise only the bare number is read.
- An icon is never the name. Describe the action ("Delete draft"), not the
  glyph ("Trash").
- A tooltip describes its trigger; it does not name it. An icon button with a
  tooltip still needs its `ariaLabel`.

## Structure

Components draw controls, not page structure. Give each page one `h1`, use
headings in order, and wrap regions in landmarks (`header`, `nav`, `main`).
`TopAppBar` draws its title as a heading, level 1 by default; set
`headingLevel` when the page has another `h1`. The navigation bar, rail and
drawer are `nav` landmarks named by their `label`: when a page has more than
one navigation landmark, give each a distinct name.

## Focus after navigation

When the page changes without a reload, the browser leaves focus where it
was, on a link that may no longer exist. Move it to the new content yourself,
usually to its heading, with `HtmlCommand.focus` from the `update` that
changes the route:

```ts
import { Component } from "effect/ui"
import { Html, HtmlCommand } from "effect/ui/html"

const PageHeading = Html.ref("PageHeading", "h1")

// In update: change the page, then focus its heading once it is drawn.
NavigatedTo: ($, { route }) => $.evolve({ route }).run(HtmlCommand.focus(PageHeading, () => Component.noop))

// In view: the heading takes the ref and can be focused without entering the tab order.
h.h1.ref(PageHeading).attr("tabindex", "-1").children(title)
```

A modal navigation drawer returns focus to its menu button when it closes.
When a destination opens a new section, pass `finalFocus: false` in its
`modal` options and move focus to that section instead.

## Announcements

Changes the user did not cause, or cannot see, need words. Use a snackbar for
short confirmations ("Message archived"): it is announced without moving
focus. For other updates, keep a live region of your own in the view and
write the text into it:

```ts
h.div.attrs({ role: "status", "aria-live": "polite" }).class("md-visually-hidden").children(model.announcement)
```

Keep the region in the view at all times and change only its text; a region
added together with its text is often not read. `md-visually-hidden` hides it
on screen and keeps it in the accessibility tree.

## Errors and forms

`TextField` links its supporting text to the control as a description. While
`error` is set it writes `aria-invalid`, shows `errorText` in place of the
supporting text, and announces it as an alert. What counts
as an error, and when to show it, is yours: validate on submit or on blur
rather than at each keystroke, and move focus to the first field in error
after a failed submit.

## Best practices

- Test with the keyboard alone: every action must be reachable with
  :Kbd[Tab], the arrow keys, :Kbd[Enter] and :Kbd[Space].
- Do not remove the focus indicator; recolor it with `--md-focus-ring-color`
  if the default lacks contrast on your surface.
- Disable a control only when the reason is clear. For a button that is busy
  rather than unavailable, add `softDisabled: true` to `disabled`: it stays
  focusable and is announced as disabled.
- Keep text in the type roles and colors in the `on-*` roles: their contrast
  is designed in.

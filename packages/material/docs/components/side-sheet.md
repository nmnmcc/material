---
title: Side sheets
description: Side sheets show supplementary content on the start or end edge of the window, over the page or beside it.
category: Containment
module: SideSheet
demo: sheets
order: 6
---

# Side sheets

`SideSheet` is a component with `content` and `actions` slots. Your model
owns `open`. The close button, a swipe toward the edge and, for a modal
sheet, Escape, a press on the scrim and Android's back gesture never close it
themselves: they emit `RequestedClose` with the reason, and you set `open` to
`false` if you agree. `RequestedBack` reports the optional back button, and
`Settled` the end of a motion.

::Example{id="side-sheet/basic"}

## Modal sheets

A modal sheet (the default) slides in from the edge over a scrim. It has a
header with the `headline` and a close button, the scrolling `content`, and
the `actions` slot under a divider for buttons such as "Apply" and "Cancel";
leave `actions` empty to drop that row. Everything behind the sheet is inert
until it closes.

`detached: true` floats the sheet 16dp from the window edges with rounded
corners on every side.

## Side and direction

`side` is logical: `"end"` (the default) is on the right in a left-to-right
page and on the left in a right-to-left one; `"start"` is the opposite. The
swipe to dismiss follows the side the sheet is drawn on.

```ts
SideSheet(h, {
  props: { open: model.open, headline: "Navigation", side: "start" },
  slots: { content: links, actions: [] },
  onEmit: { RequestedClose: () => Message.ClosedNav(), RequestedBack: () => undefined, Settled: () => undefined }
})
```

## Back button

`showBack: true` adds a back button before the headline, for a sheet that
steps through several views. It emits `RequestedBack`; switch the content in
your model.

## Standard sheets

`modal: false` draws the sheet in place, part of the page's layout: put it in
a flex row beside the main content, which narrows to make room. It has no
scrim, presses outside do not ask to close it, and opening or closing it
leaves focus where it is.

::Example{id="side-sheet/standard"}

## Accessibility

- The sheet is a `dialog` named by its headline. A modal sheet traps focus
  while it is open and returns it to the opener when it closes.
- The close button is always present, named by `closeLabel` (`"Close"` by
  default); the back button by `backLabel` (`"Back"`).

| Keys                       | Action                                                  |
| -------------------------- | ------------------------------------------------------- |
| :Kbd[Escape]               | Request to close a modal sheet (`reason: "escape-key"`) |
| :Kbd[Tab], :Kbd[Shift+Tab] | Move between controls, kept inside a modal sheet        |
| :Kbd[Enter], :Kbd[Space]   | Press the focused button                                |

## Best practices

- Use a standard side sheet for content people refer to while they work on
  the page, such as details or filters, on medium and wider windows.
- Use a modal side sheet when the window is too narrow to show the sheet
  beside the content.
- On compact windows, prefer a bottom sheet.
- Keep a short, specific headline; it is the sheet's accessible name.

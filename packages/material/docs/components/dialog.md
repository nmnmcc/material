---
title: Dialogs
description: Dialogs interrupt with a decision or a short task in a modal window, basic or full-screen.
category: Containment
module: Dialog
demo: dialogs
order: 4
---

# Dialogs

`Dialog` is a component with `content` and `actions` slots, and an
`actionBar` slot for a full-screen dialog's bottom action bar. It keeps no state
of its own: your model owns `open`. Escape, a press on the scrim, the close
button and Android's back gesture never close it directly; they emit
`RequestedClose` with the reason, and you decide whether to set `open` to
`false`. `Settled` reports when the enter or exit motion has finished.

::Example{id="dialog/basic"}

## Basic dialogs

A basic dialog floats over a scrim, 280 to 560dp wide. Its header shows the
`headline` and the `supportingText`; `icon` adds a hero icon above a
centred headline. The `actions` slot holds text buttons,
aligned to the end. Put `autofocus` on the least destructive action, so a
stray :Kbd[Enter] does no harm.

Longer content goes in the `content` slot, which scrolls between the header
and the actions; dividers appear at whichever edge has more to scroll.

## Lists and other wide content

`flush: true` lets the `content` slot span the dialog's full width, for a list
of choices. The list's rows keep their own controls and messages.

::Example{id="dialog/list"}

## Full-screen dialogs

`variant: "fullScreen"` fills the window on compact screens (at most 560dp
wide on larger ones). It shows a top bar with a close button, the headline
and the `actions` slot, usually a single confirming text button, over a
scrolling body that holds the supporting text and the `content`. Buttons in
the `actionBar` slot sit in a 56dp bottom action bar across the dialog, which
rises to level 2 while content scrolls under it. Use it for a task with
several fields, such as creating an event.

::Example{id="dialog/full-screen"}

## Refusing a close

`RequestedClose` carries the `reason`: `"escape-key"`, `"outside-press"`,
`"close-press"` (the full-screen close button), `"close-watcher"` (the back
gesture) and others. Ignore the ones you do not want to honour; for example,
keep a dialog with unsaved input open when the scrim is pressed:

```ts
RequestedClose: ($, { reason }) =>
  reason === "outside-press" && $.model.dirty ? $.model : $.evolve({ open: () => false })
```

`disablePointerDismissal: true` stops presses on the scrim from asking at all,
and `alert: true` builds the dialog on the kit's `AlertDialog`, for which a
press outside never asks to close.

## Accessibility

- A basic dialog has `role="alertdialog"`, a full-screen one `role="dialog"`;
  both are modal (`aria-modal="true"`).
- The headline names the dialog (`aria-labelledby`) and the supporting text
  describes it (`aria-describedby`). Without a headline, pass `label`.
- Opening moves focus into the dialog, to the element with `autofocus` if
  there is one; focus stays inside while it is open and returns to the
  control that opened it when it closes.
- The full-screen close button is named by `closeLabel`, `"Close"` by default.

| Keys                       | Action                                                 |
| -------------------------- | ------------------------------------------------------ |
| :Kbd[Tab], :Kbd[Shift+Tab] | Move between the dialog's controls, wrapping inside it |
| :Kbd[Escape]               | Request to close (`reason: "escape-key"`)              |
| :Kbd[Enter], :Kbd[Space]   | Press the focused button                               |

## Best practices

- Use a dialog only for a decision that must be made now; prefer a snackbar
  or an inline message for information.
- Make the headline a question or a statement of the decision, and the
  action labels verbs that answer it: "Delete", not "OK".
- Keep to two actions; a third, such as "Learn more", goes first.
- Do not open a dialog from a dialog.

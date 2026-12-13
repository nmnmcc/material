---
title: Snackbar
description: Snackbars show a brief message about a process at the bottom of the window, with an optional action.
category: Communication
module: Snackbar
demo: snackbar
order: 4
---

# Snackbar

Snackbars are toasts of the kit's `ToastProvider`. Draw the provider with
`SnackbarProviderProps` near the root of your app and `Snackbars` inside it.
Any component below the provider shows a snackbar by sending it a request,
`$.send(ToastProvider, show(data))`; the provider owns the queue and the
timers, and `Snackbars` sends you `onAction(id)` when an action is pressed.

::Example{id="snackbar/basic"}

## Configurations

A snackbar holds one message and, optionally, a text button (`action`) and a
close icon button (`showClose`). A long action label moves below the message
with `longerAction: true`. `SnackbarSurface` draws the same markup without
behaviour, for previews and documentation.

::Example{id="snackbar/configurations"}

## Duration

`duration` is `"short"` (4s), `"long"` (10s) or `"indefinite"`. A snackbar
with an action is indefinite by default, so the user has time to act on it;
one without leaves after 4s. The timer starts when the snackbar reaches the
screen, not when it is queued, and pauses while it is pointed at or focused.

## Queueing and dismissing

Snackbars show one at a time, in the order they were sent. Showing a
snackbar with an `id` already in use replaces its content in place.
`dismiss(id)` removes a snackbar, on screen or waiting.

::Example{id="snackbar/queue"}

## From an Effect service

Code outside a component, such as a background sync, posts through the kit's
`Toaster` service with `post`. Draw a `ToasterRelay` inside the provider and
provide `Toaster.layer` to the component that runs it.

```ts
const sync = Effect.gen(function* () {
  yield* runSync
  yield* post({ id: "synced", message: "Sync finished" })
})
```

## Position

Snackbars sit at the bottom centre of the window; `align: "start"` on
`Snackbars` moves them to the start on wide windows. A page with a FAB or a
bottom bar raises them by setting `--md-snackbar-bottom`.

## Behaviour

- Pressing the action sends `onAction(id)` and dismisses the snackbar.
- The close button, :Kbd[Escape] and a horizontal swipe dismiss it.
- The provider emits `Dismissed` with the id when the user closes a
  snackbar, by its action, close button, :Kbd[Escape] or a swipe, or when its
  time runs out, as the first example shows; `dismiss(id)` emits nothing.

## Accessibility

- The viewport is a polite live region named "Notifications" (`label`), so a
  new snackbar is announced without moving focus.
- The action label is the snackbar's accessible description; the close
  button is named "Dismiss" (`closeLabel`).
- A snackbar never takes focus by itself: anything it offers must also be
  reachable elsewhere.

| Keys         | Action                                       |
| ------------ | -------------------------------------------- |
| :Kbd[F6]     | Move focus to the snackbars, and back        |
| :Kbd[Tab]    | Move between the action and the close button |
| :Kbd[Escape] | Dismiss the focused snackbar                 |

## Best practices

- Keep the message to one or two short lines; say what happened.
- Offer at most one action, such as "Undo" or "Retry", never "Dismiss":
  use `showClose` for that.
- Do not put essential information or the only way to do something in a
  snackbar: it may leave before the user sees it.
- Use a dialog when the user must respond before going on.

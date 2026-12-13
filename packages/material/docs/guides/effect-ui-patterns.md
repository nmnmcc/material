---
title: Effect UI patterns
description: How the components fit an Effect UI app, who owns which state, how their messages and events reach you, and why some need keys.
order: 7
---

# Effect UI patterns

The components are written the way an Effect UI app is: state is Schema data,
behaviour is pure `init`, `update` and `view`, and effects are Commands,
Subscriptions and mounts that the runtime runs. This guide explains the few
shapes their APIs take, so that a new component reads like one you already
know.

## View functions

Most components are view functions: `Button(h, options)` returns an element
builder that you place in your view. They keep no state. Every value they show
comes from your options, and every interaction arrives as your own message:

```ts
Button(h, { label: "Save", onPress: Message.ClickedSave() })
Checkbox(h, {
  label: "Remember me",
  checked: model.remember,
  onToggle: (checked) => Message.ToggledRemember({ checked })
})
Tabs(h, { label: "Sections", value: model.tab, tabs, onSelect: (value) => Message.SelectedTab({ value }) })
```

An option such as `onPress` takes a message; one that carries a value, such
as `onToggle`, takes a function from the value to a message. Since the
function returns a builder, you can chain `.key(...)`, `.class(...)` or
`.attrs(...)` on the simple ones.

## Components

A few components are Effect UI components with `props`, `slots` and events,
because they own markup or behaviour you should not redraw: `Dialog`,
`BottomSheet`, `SideSheet`, `Menu`, `FabMenu`, the date and time pickers,
`ScrollField`, `PersistentRichTooltip`. You call them with the standard
child options and map their events with `onEmit`:

```ts
Dialog(h, {
  props: { open: model.confirming, headline: "Discard draft?" },
  slots: {
    content: [],
    actions: [
      Button(h, { label: "Cancel", color: "text", onPress: Message.ClosedDialog() }),
      Button(h, { label: "Discard", color: "text", onPress: Message.ClickedDiscard() })
    ]
  },
  onEmit: { RequestedClose: () => Message.ClosedDialog(), Settled: () => undefined }
})
```

`onEmit` has one handler per event tag, which returns your message; return
`undefined` for an event you do not need.

## Who owns the state

The rule throughout the library: **a value the user can see and you might
want to know is yours; what only serves the interaction is the component's.**

- **Yours:** whether a switch is on, the selected tab, a slider's value, the
  text of a field, whether a dialog or a sheet is open, the picked date. You
  keep them in your Model and pass them in.
- **The component's:** which item has focus inside a toolbar, a drag in
  progress, a picker's draft before OK, a tooltip's hover timer, the phase of
  an animation.

A component never changes a value you own. It reports what the user asked
for, and you decide:

- `onToggle(checked)`, `onSelect(value)`, `onChange(value)` and `onMove(value)`
  carry the value to store. Store it, and the component shows it.
- `RequestedClose` (with a reason such as Escape or the scrim) asks you to
  close a dialog or a sheet. Set `open: false`, or keep it open, for
  example while a form has unsaved changes.
- Pickers report a value only when it is confirmed (OK, Enter on a day).

Because the value lives in your Model, it is in your tests, your persisted
state and your undo history, and two components showing it never disagree.

## Your messages

Name the messages you map to as facts, in the past tense, after what happened:
`ClickedSave`, `ToggledWifi`, `SelectedTab`, `ClosedDialog`. Let `update`
decide what the fact means. Do not add a message that does nothing; when you
need no event, leave the option out (or return `undefined` from `onEmit`).

## Keys for several instances

Some view functions draw a component inside: a switch keeps its drag, a
slider its pressed handle, tabs and toolbars their focused item, a text field
whether it has focus. Effect UI
tells sibling components apart by key, so each instance needs a key that is
stable and unique among its siblings.

- `Slider`, `TextField` and `Search` require `key`.
- `Switch` falls back to its `id`, `name`, `label` or `ariaLabel`, and a
  radio group to its `name` or `label`; pass `key` when those are missing or
  repeat.
- `Tabs`, `Toolbar`, `Progress` and others take an optional `key`; give one
  to each instance when a view draws several.
- Effect UI components (`Dialog`, `Menu` and the rest) take `key` like any
  child.

Use the identity of the data, not its position. Keyed by id, each switch
keeps its own element, and focus, when items are added, removed or reordered:

::Example{id="guides-effect-ui-patterns/keys"}

Without a key where one is needed, the view fails rather than mixing up two
instances.

## Commands and Subscriptions

The components keep side effects out of `view`, as your components should:

- Focus, scrolling, measuring and waiting for an animation are
  `HtmlCommand`s, run from `update` after the render they depend on. A chip
  set moves focus to the next chip after a removal with
  `HtmlCommand.focus`.
- Timers are Commands that sleep. A tooltip's long press is
  `Effect.sleep` in a Command, interrupted when the finger lifts.
- Page-wide inputs are Subscriptions. The carousel follows
  `prefers-reduced-motion` with `HtmlSubscription.onMediaQuery`.

Your app uses the same tools around the components: `HtmlCommand.focus` to
move focus after navigation, a Subscription for a media query, a Command for
a request. Components that need app-wide coordination use the kit's
providers: snackbars are shown with `$.send(ToastProvider, show(...))` from
any component inside the provider.

## Why mounts are visual only

Some effects need the element itself: the ripple follows the pointer, a
shape's outline is rewritten on each animation frame, the tab indicator is
measured and placed, a dialog shows its dividers when its content scrolls.
These are mounts, and they only ever change how things look. They write
styles and `data-*` attributes on the element; they never hold a value your
`update` depends on.

That keeps the Model the single source of truth:

- `view` is a pure function of the Model, so a server render, a Scene test and
  the browser draw the same thing. Mounts never run on the server; the
  page is correct without them, only less animated.
- An effect that the Model needs (a measured size that changes layout, the
  scroll position of a top app bar) arrives as a message instead, and you
  store it.
- Tests can ignore mounts: a Scene acknowledges them, a Play runs them. See
  [Testing](./testing.md).

## Best practices

- Keep every value the user changes in your Model; pass it in, store what
  comes back.
- Write `update` handlers that store the reported value as is
  (`$.evolve({ wifi: () => checked })`), and validate there if you must
  refuse a value.
- Give stateful instances keys from your data.
- Do not reach into a component's DOM: use its options, its events and its
  public CSS hooks.

---
title: Testing
description: Test views that use the components with Effect UI Scenes and Plays, and how the library checks itself against the spec.
order: 8
---

# Testing

Views built with the library are tested like any Effect UI view: a **Story**
drives `update` with messages, a **Scene** drives the rendered view, and a
**Play** mounts the whole tree on a test host. The components need one thing
from you in Scenes: acknowledging their ripples.

## Stories

Your `update` handles the messages the components send, so test it directly
with a Story, without any view. Nothing in a Story is specific to this
library: send `ToggledWifi({ checked: true })` and check the Model.

## Scenes and ripples

A Scene renders the view and lets you click, type and press keys through it,
querying elements by role. It does not run mounts. Instead, it counts each new
mount as work in flight and fails the test until a step acknowledges it, so
that no effect goes unnoticed.

Every interactive component (a button, a chip, a list item, a tab) mounts a
ripple. `acknowledgeRipples(scene, count)` from `@nmnmcc/material/Testing`
acknowledges the first `count` of them in document order:

```ts
import { describe, it } from "@effect/vitest"
import { Effect, Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { HtmlLocator, HtmlScene } from "effect/ui/html/testing"
import { Locator } from "effect/ui/testing"
import { Button } from "@nmnmcc/material/Button"
import { acknowledgeRipples } from "@nmnmcc/material/Testing"

const Message = UiSchema.TaggedEnum({ ClickedSave: {} })

const Editor = Html.component({
  name: "Editor",
  model: Schema.Struct({ saves: Schema.Finite }),
  message: Message
}).make({
  init: () => ({ saves: 0 }),
  update: { ClickedSave: ($) => $.evolve({ saves: (n) => n + 1 }) },
  view: (h, model) =>
    h.div(
      Button(h, { label: "Save", icon: "save", onPress: Message.ClickedSave() }),
      Button(h, { label: "Share", color: "text" }),
      h.output.children(`saves: ${model.saves}`)
    )
})

const save = HtmlLocator.role("button", { name: "Save" })

describe("Editor", () => {
  it.effect("saves on a press", () =>
    Effect.gen(function* () {
      const scene = acknowledgeRipples(yield* HtmlScene.make(Editor, {}), 2)
      scene.click(save).expect(Locator.text("saves: 1")).toHaveText("saves: 1")
    })
  )
})
```

The count is the number of ripples the view draws: here two buttons, two
ripples. When the count is wrong, the Scene fails and lists the mounts it
found. Two locators help with other assertions on ripples: `rippleAt(index)`
and `rippleIn(container)`.

Components with mounts other than the ripple (the tab indicator, a morphing
shape, a dialog's scroll edges) need those acknowledged as well, with the
Scene's own `expectMount(locator, mount)`. The mounts are exported from each
module, such as `PlaceTabIndicator` from `@nmnmcc/material/Tabs`.

Query by role and name, as a person using a screen reader would find the
control. A test that finds the Save button by `HtmlLocator.role("button",
{ name: "Save" })` also checks that it is named.

## Plays

A Play mounts the component on `TestHost`, with real Commands, Subscriptions
and mounts, so it needs no acknowledgement. Use it where the behaviour spans
renders: focus moving, a timer firing, a component's own state.

```ts
import { layer } from "@effect/vitest"
import { Effect } from "effect"
import { HtmlLocator, HtmlPlay } from "effect/ui/html/testing"
import { TestHost } from "effect/ui/testing"
import { Settings } from "./Settings.ts" // switches, with "Wi-Fi" off at first

const wifi = HtmlLocator.role("switch", { name: "Wi-Fi" })

layer(TestHost.layer(), { buildPerTest: true })("Settings", (it) => {
  it.effect("turns Wi-Fi on", () =>
    Effect.gen(function* () {
      const play = yield* HtmlPlay.make(Settings, {})
      yield* play.click(wifi)
      yield* play.expect(wifi).toHaveAttribute("aria-checked", "true")
      yield* play.expect(wifi).toBeFocused()
    })
  )
})
```

Write mostly Stories and Scenes, which are fast and exact, and a Play for
each flow that depends on focus or time.

## What to assert

The components' own roles, keys and events are tested in the library. In
your tests, assert what your app adds:

- that each control is found by the name you gave it;
- that the messages you mapped change the Model as intended;
- that the values you pass in show (`aria-checked`, `aria-selected`,
  `aria-current`);
- that focus lands where you move it after navigation or a dialog.

Avoid asserting on `md-*` classes or the inner structure of a component:
they are not part of the API.

## Conformance

The library checks itself against the specification in a real browser. Each
component has a demo page of every variant, size and state, and a conformance
spec that opens it with Playwright and compares sizes, paddings, corner radii,
type and colors with the values of the pinned spec. The same suite builds
the site for the support floor and checks that it starts without errors and
that the theme still switches between light and dark.

These specs live in the repository (`test/conformance/`), not in the package.
They are what "exact fidelity" means for this library: a change that moves a
measurement off the spec fails them. If you style around components as
[Tokens and styling](./tokens-and-styling.md) describes, their measurements stay
the spec's.

## Best practices

- Acknowledge exactly the ripples your view draws; a changed count is a
  useful signal that the view changed.
- Find elements by role and name, not by class.
- Keep Plays for focus, timing and mounted behaviour.

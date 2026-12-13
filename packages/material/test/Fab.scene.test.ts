// FAB and extended FAB names and events.
import { describe, it } from "@effect/vitest"
import { Effect, Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { HtmlLocator, HtmlScene } from "effect/ui/html/testing"
import { Locator } from "effect/ui/testing"
import { ExtendedFab, Fab } from "../src/components/Fab/Fab.ts"
import { acknowledgeRipples } from "../src/Testing.ts"

const DemoMessage = UiSchema.TaggedEnum({
  ClickedCompose: {},
  ClickedEdit: {}
})

const Demo = Html.component({
  name: "Demo",
  props: Schema.Struct({ expanded: Schema.Boolean }),
  model: Schema.Struct({ presses: Schema.Finite }),
  message: DemoMessage
}).make({
  init: () => ({ presses: 0 }),
  update: {
    ClickedCompose: ($) => $.evolve({ presses: (n) => n + 1 }),
    ClickedEdit: ($) => $.evolve({ presses: (n) => n + 10 })
  },
  view: (h, model) =>
    h.div(
      Fab(h, { icon: "edit", ariaLabel: "Edit", size: "large", onPress: DemoMessage.ClickedEdit() }),
      ExtendedFab(h, {
        icon: "edit",
        label: "Compose",
        expanded: h.props.expanded,
        onPress: DemoMessage.ClickedCompose()
      }),
      h.output.children(`presses: ${model.presses}`)
    )
})

const edit = HtmlLocator.role("button", { name: "Edit" })
const compose = HtmlLocator.role("button", { name: "Compose" })

describe("Fab", () => {
  it.effect("a FAB is a button named by its aria-label", () =>
    Effect.gen(function* () {
      const s = acknowledgeRipples(yield* HtmlScene.make(Demo, { expanded: true }), 2)
      s.expect(edit)
        .toHaveAttribute("type", "button")
        .expect(edit)
        .toHaveAttribute("aria-label", "Edit")
        .click(edit)
        .expect(Locator.text("presses: 10"))
        .toHaveText("presses: 10")
    })
  )

  it.effect("an extended FAB is named by its label and presses", () =>
    Effect.gen(function* () {
      const s = acknowledgeRipples(yield* HtmlScene.make(Demo, { expanded: true }), 2)
      s.expect(compose)
        .toExist()
        .expect(compose)
        .toHaveAttribute("data-collapsed", false)
        .click(compose)
        .expect(Locator.text("presses: 1"))
        .toHaveText("presses: 1")
    })
  )

  it.effect("a collapsed extended FAB keeps its label as its name", () =>
    Effect.gen(function* () {
      const s = acknowledgeRipples(yield* HtmlScene.make(Demo, { expanded: false }), 2)
      s.expect(compose)
        .toHaveAttribute("data-collapsed", "")
        .click(compose)
        .expect(Locator.text("presses: 1"))
        .toHaveText("presses: 1")
    })
  )
})

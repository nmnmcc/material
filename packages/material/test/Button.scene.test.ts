// Button and toggle button roles, names and events.
import { describe, it } from "@effect/vitest"
import { Effect, Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { HtmlLocator, HtmlScene } from "effect/ui/html/testing"
import { Locator } from "effect/ui/testing"
import { Button, ToggleButton } from "../src/components/Button/Button.ts"
import { acknowledgeRipples } from "../src/Testing.ts"

const DemoMessage = UiSchema.TaggedEnum({
  ClickedSave: {},
  ToggledBold: { bold: Schema.Boolean }
})

const Demo = Html.component({
  name: "Demo",
  props: Schema.Struct({ disabled: Schema.Boolean }),
  model: Schema.Struct({ bold: Schema.Boolean, saves: Schema.Finite }),
  message: DemoMessage
}).make({
  init: () => ({ bold: false, saves: 0 }),
  update: {
    ClickedSave: ($) => $.evolve({ saves: (n) => n + 1 }),
    ToggledBold: ($, { bold }) => $.evolve({ bold })
  },
  view: (h, model) =>
    h.div(
      Button(h, { label: "Save", icon: "save", disabled: h.props.disabled, onPress: DemoMessage.ClickedSave() }),
      ToggleButton(h, {
        label: "Bold",
        selected: model.bold,
        onToggle: (bold) => DemoMessage.ToggledBold({ bold })
      }),
      h.output.children(`saves: ${model.saves}`)
    )
})

const save = HtmlLocator.role("button", { name: "Save" })
const bold = HtmlLocator.role("button", { name: "Bold" })

describe("Button", () => {
  it.effect("is named by its label, not its icon", () =>
    Effect.gen(function* () {
      const s = acknowledgeRipples(yield* HtmlScene.make(Demo, { disabled: false }), 2)
      s.expect(save)
        .toHaveAttribute("type", "button")
        .click(save)
        .expect(Locator.text("saves: 1"))
        .toHaveText("saves: 1")
    })
  )

  it.effect("sends nothing while disabled", () =>
    Effect.gen(function* () {
      const s = acknowledgeRipples(yield* HtmlScene.make(Demo, { disabled: true }), 2)
      s.expect(save).toBeDisabled()
    })
  )

  it.effect("a toggle button reports the value the user asked for", () =>
    Effect.gen(function* () {
      const s = acknowledgeRipples(yield* HtmlScene.make(Demo, { disabled: false }), 2)
      s.expect(bold)
        .toHaveAttribute("aria-pressed", "false")
        .click(bold)
        .expect(bold)
        .toHaveAttribute("aria-pressed", "true")
        .click(bold)
        .expect(bold)
        .toHaveAttribute("aria-pressed", "false")
    })
  )
})

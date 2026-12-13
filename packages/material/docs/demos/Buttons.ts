import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { Button, LinkButton, ToggleButton, type ButtonColor, type ButtonSize } from "@nmnmcc/material/Button"
import { DemoPage, DemoSection } from "./DemoPage.ts"

const ButtonsDemoMessage = UiSchema.TaggedEnum({
  ToggledButton: { id: Schema.String, selected: Schema.Boolean },
  ClickedButton: {}
})

const colors: ReadonlyArray<ButtonColor> = ["filled", "tonal", "elevated", "outlined", "text"]
const sizes: ReadonlyArray<ButtonSize> = ["extraSmall", "small", "medium", "large", "extraLarge"]

export const ButtonsDemo = Html.component({
  name: "ButtonsDemo",
  model: Schema.Struct({ selected: Schema.Array(Schema.String), clicks: Schema.Finite }),
  message: ButtonsDemoMessage
}).make({
  init: () => ({ selected: [], clicks: 0 }),
  update: {
    ToggledButton: ($, { id, selected }) =>
      $.evolve({ selected: (s) => (selected ? [...s, id] : s.filter((x) => x !== id)) }),
    ClickedButton: ($) => $.evolve({ clicks: (n) => n + 1 })
  },
  view: (h, model) =>
    DemoPage(h, { title: "Buttons" }).children(
      ...colors.map((color) =>
        DemoSection(h, {
          title: color,
          id: `button-${color}`,
          children: sizes.flatMap((size) => [
            Button(h, { label: "Label", icon: "add", color, size, onPress: ButtonsDemoMessage.ClickedButton() }).attrs({
              "data-demo": `${color}-${size}-round`
            }),
            Button(h, {
              label: "Label",
              color,
              size,
              shape: "square",
              onPress: ButtonsDemoMessage.ClickedButton()
            }).attrs({ "data-demo": `${color}-${size}-square` })
          ])
        })
      ),
      DemoSection(h, {
        title: "Disabled",
        children: colors.map((color) =>
          Button(h, { label: "Disabled", color, disabled: true }).attrs({ "data-demo": `${color}-disabled` })
        )
      }),
      ...(["filled", "tonal", "elevated", "outlined"] as const).map((color) =>
        DemoSection(h, {
          title: `Toggle · ${color}`,
          children: sizes.map((size) => {
            const id = `${color}-${size}`
            return ToggleButton(h, {
              label: "Toggle",
              icon: "favorite",
              color,
              size,
              selected: model.selected.includes(id),
              onToggle: (selected) => ButtonsDemoMessage.ToggledButton({ id, selected })
            }).attrs({ "data-demo": `toggle-${id}` })
          })
        })
      ),
      DemoSection(h, {
        title: "Link button",
        children: [LinkButton(h, { label: "Read the guidelines", href: "/buttons", color: "text" })]
      }),
      h.p.attr("role", "status").children(`Pressed ${model.clicks} times`)
    )
})

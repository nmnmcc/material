import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { Button } from "@nmnmcc/material/Button"
import { defaultConfig, Mode, Theme } from "@nmnmcc/material/Theme"
import { className } from "@nmnmcc/material/Typography"

const panel = { display: "flex", flexDirection: "column", gap: "12px", padding: "16px", borderRadius: "16px" }

export const Example = Html.component({
  name: "NestedThemes",
  model: Schema.Null,
  message: UiSchema.TaggedEnum({})
}).make({
  init: () => null,
  update: {},
  view: (h) =>
    h.div(
      Mode.literals.map((mode) => {
        const theme = { ...defaultConfig, mode }
        return Theme(h, theme, { ...panel })
          .key(mode)
          .children(
            h.span.class(className("labelLarge")).children(`mode: "${mode}"`),
            Button(h, { label: "Continue", color: "tonal" })
          )
      })
    )
})

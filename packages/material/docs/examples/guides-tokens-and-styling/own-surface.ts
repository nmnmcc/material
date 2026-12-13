import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { Button } from "@nmnmcc/material/Button"
import { Icon } from "@nmnmcc/material/Icon"
import { className } from "@nmnmcc/material/Typography"

// A surface of the app's own, drawn only with system tokens: it follows
// every theme, mode and contrast level without a line of its own.
const tile = {
  display: "grid",
  gap: "8px",
  maxWidth: "320px",
  padding: "16px",
  borderRadius: "var(--md-sys-shape-corner-large)",
  backgroundColor: "var(--md-sys-color-surface-container-high)",
  color: "var(--md-sys-color-on-surface)"
}

export const Example = Html.component({
  name: "OwnSurface",
  model: Schema.Null,
  message: UiSchema.TaggedEnum({})
}).make({
  init: () => null,
  update: {},
  view: (h) =>
    h.div(
      h.section
        .style(tile)
        .children(
          h.span.style({ color: "var(--md-sys-color-primary)" }).children(Icon(h, "directions_bike")),
          h.h3.class(className("titleMedium")).style({ margin: "0" }).children("Morning ride"),
          h.p
            .class(className("bodyMedium"))
            .style({ margin: "0", color: "var(--md-sys-color-on-surface-variant)" })
            .children("24 km along the river, back before nine."),
          Button(h, { label: "Start", icon: "play_arrow", color: "tonal" })
        )
    )
})

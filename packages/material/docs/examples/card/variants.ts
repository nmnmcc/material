import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { Card, CardHeader, CardMedia, CardVariant } from "@nmnmcc/material/Card"
import { ListMonogram } from "@nmnmcc/material/List"

export const Example = Html.component({
  name: "CardVariants",
  model: Schema.Null,
  message: UiSchema.TaggedEnum({})
}).make({
  init: () => null,
  update: {},
  view: (h) =>
    h.div(
      CardVariant.literals.map((variant) =>
        Card(h, { variant, layout: "horizontal" })
          .key(variant)
          .style({ width: "320px" })
          .children(
            CardHeader(h, {
              headline: variant,
              subhead: "Horizontal layout",
              leading: [ListMonogram(h, { initial: variant[0]!.toUpperCase() })]
            }),
            CardMedia(h)
          )
      )
    )
})

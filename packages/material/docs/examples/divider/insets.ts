import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { Divider, DividerInset } from "@nmnmcc/material/Divider"
import { className } from "@nmnmcc/material/Typography"

export const Example = Html.component({
  name: "DividerInsets",
  model: Schema.Null,
  message: UiSchema.TaggedEnum({})
}).make({
  init: () => null,
  update: {},
  view: (h) =>
    h.div
      .style({ flexDirection: "column", alignItems: "stretch", width: "320px" })
      .children(
        DividerInset.literals.flatMap((inset) => [
          h.p.key(`${inset}-text`).class(className("bodyMedium")).style({ margin: "0" }).children(`inset: "${inset}"`),
          Divider(h, { inset }).key(inset)
        ])
      )
})

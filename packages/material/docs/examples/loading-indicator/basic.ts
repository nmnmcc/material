import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { LoadingIndicator } from "@nmnmcc/material/LoadingIndicator"

export const Example = Html.component({
  name: "LoadingIndicatorExample",
  model: Schema.Null,
  message: UiSchema.TaggedEnum({})
}).make({
  init: () => null,
  update: {},
  view: (h) =>
    h.div(
      LoadingIndicator(h, { label: "Loading messages" }),
      LoadingIndicator(h, { label: "Refreshing", contained: true })
    )
})

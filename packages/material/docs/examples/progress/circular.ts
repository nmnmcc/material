import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { CircularProgress } from "@nmnmcc/material/Progress"

export const Example = Html.component({
  name: "CircularProgressVariants",
  model: Schema.Null,
  message: UiSchema.TaggedEnum({})
}).make({
  init: () => null,
  update: {},
  view: (h) =>
    h.div(
      CircularProgress(h, { key: "flat", label: "Flat", value: 70 }),
      CircularProgress(h, { key: "wavy", label: "Wavy", value: 70, variant: "wavy" }),
      CircularProgress(h, { key: "thick", label: "Thick", value: 70, variant: "wavy", thickness: 8 }),
      CircularProgress(h, { key: "flat-busy", label: "Loading", value: null }),
      CircularProgress(h, { key: "wavy-busy", label: "Loading", value: null, variant: "wavy" })
    )
})

import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { LinearProgress } from "@nmnmcc/material/Progress"

export const Example = Html.component({
  name: "LinearProgressVariants",
  model: Schema.Null,
  message: UiSchema.TaggedEnum({})
}).make({
  init: () => null,
  update: {},
  view: (h) =>
    h.div
      .style({ flexDirection: "column", alignItems: "stretch", gap: "24px", width: "100%" })
      .children(
        LinearProgress(h, { key: "flat", label: "Flat", value: 40 }),
        LinearProgress(h, { key: "wavy", label: "Wavy", value: 40, variant: "wavy" }),
        LinearProgress(h, { key: "thick", label: "Thick", value: 60, variant: "wavy", thickness: 8 }),
        LinearProgress(h, { key: "flat-busy", label: "Loading", value: null }),
        LinearProgress(h, { key: "wavy-busy", label: "Loading", value: null, variant: "wavy" })
      )
})

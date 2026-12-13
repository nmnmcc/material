import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { ChipSet, ChipSetItem } from "@nmnmcc/material/Chip"

const sizes = ["Small", "Medium", "Large"]

const Message = UiSchema.TaggedEnum({ PickedSize: { size: Schema.String } })

export const Example = Html.component({
  name: "ChipSetExample",
  model: Schema.Struct({ size: Schema.String }),
  message: Message
}).make({
  init: () => ({ size: "Medium" }),
  update: {
    PickedSize: ($, { size }) => $.evolve({ size: () => size })
  },
  view: (h, model) =>
    ChipSet(h, {
      key: "sizes",
      props: {
        label: "Size",
        selection: "single",
        chips: sizes.map((size) => ChipSetItem.Filter({ value: size, label: size, selected: size === model.size }))
      },
      onEmit: (event) => (event._tag === "Toggled" ? Message.PickedSize({ size: event.value }) : undefined)
    })
})

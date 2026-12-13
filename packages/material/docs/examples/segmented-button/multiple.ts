import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { SegmentedButton } from "@nmnmcc/material/SegmentedButton"

const Message = UiSchema.TaggedEnum({ ChangedSizes: { sizes: Schema.Array(Schema.String) } })

export const Example = Html.component({
  name: "MultiSelectSegmentedButton",
  model: Schema.Struct({ sizes: Schema.Array(Schema.String) }),
  message: Message
}).make({
  init: () => ({ sizes: ["s", "m"] }),
  update: {
    ChangedSizes: ($, { sizes }) => $.evolve({ sizes: () => sizes })
  },
  view: (h, model) =>
    h.div(
      SegmentedButton(h, {
        ariaLabel: "Sizes",
        multiple: true,
        segments: [
          { value: "xs", label: "XS" },
          { value: "s", label: "S" },
          { value: "m", label: "M" },
          { value: "l", label: "L" },
          { value: "xl", label: "XL", disabled: true }
        ],
        value: model.sizes,
        onChange: (sizes) => Message.ChangedSizes({ sizes })
      }),
      h.span(model.sizes.length === 0 ? "Any size" : `${model.sizes.length} sizes`)
    )
})

import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { RadioGroup } from "@nmnmcc/material/Radio"

const Message = UiSchema.TaggedEnum({ PickedPlan: { plan: Schema.String } })

export const Example = Html.component({
  name: "RadioHorizontal",
  model: Schema.Struct({ plan: Schema.NullOr(Schema.String) }),
  message: Message
}).make({
  init: () => ({ plan: null }),
  update: {
    PickedPlan: ($, { plan }) => $.evolve({ plan: () => plan })
  },
  view: (h, model) =>
    RadioGroup(h, {
      label: "Plan",
      orientation: "horizontal",
      required: true,
      error: model.plan === null,
      value: model.plan,
      items: [
        { value: "monthly", label: "Monthly" },
        { value: "yearly", label: "Yearly" },
        { value: "lifetime", label: "Lifetime", disabled: true }
      ],
      onPick: (plan) => Message.PickedPlan({ plan })
    })
})

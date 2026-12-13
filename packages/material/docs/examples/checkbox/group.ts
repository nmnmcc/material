import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { Checkbox, CheckboxGroup } from "@nmnmcc/material/Checkbox"

const toppings = ["Cheese", "Mushrooms", "Olives"]

const Message = UiSchema.TaggedEnum({ UpdatedToppings: { value: Schema.Array(Schema.String) } })

export const Example = Html.component({
  name: "CheckboxGroupExample",
  model: Schema.Struct({ toppings: Schema.Array(Schema.String) }),
  message: Message
}).make({
  init: () => ({ toppings: ["Cheese"] }),
  update: {
    UpdatedToppings: ($, { value }) => $.evolve({ toppings: () => value })
  },
  view: (h, model) =>
    CheckboxGroup(h, {
      label: "Toppings",
      value: model.toppings,
      allValues: toppings,
      onUpdate: (value) => Message.UpdatedToppings({ value }),
      children: [
        Checkbox(h, { key: "all", label: "All toppings", parent: true }),
        ...toppings.map((topping) => Checkbox(h, { key: topping, label: topping, value: topping }))
      ]
    })
})

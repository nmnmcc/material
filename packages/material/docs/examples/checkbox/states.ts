import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { Checkbox } from "@nmnmcc/material/Checkbox"

export const Example = Html.component({
  name: "CheckboxStates",
  model: Schema.Null,
  message: UiSchema.TaggedEnum({})
}).make({
  init: () => null,
  update: {},
  view: (h) =>
    h.div(
      Checkbox(h, { key: "unchecked", label: "Unchecked" }),
      Checkbox(h, { key: "checked", label: "Checked", checked: true }),
      Checkbox(h, { key: "indeterminate", label: "Indeterminate", indeterminate: true }),
      Checkbox(h, { key: "error", label: "Error", error: true, checked: true }),
      Checkbox(h, { key: "disabled", label: "Disabled", disabled: true, checked: true })
    )
})

import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { Tabs } from "@nmnmcc/material/Tabs"

const Message = UiSchema.TaggedEnum({ SelectedTab: { value: Schema.String } })

// The public hooks of Tabs, set on a wrapper: a pill behind the label.
const pill = {
  "--md-tabs-divider-color": "transparent",
  "--md-tabs-indicator-height": "100%",
  "--md-tabs-indicator-shape": "var(--md-sys-shape-corner-full)",
  "--md-tabs-indicator-color": "var(--md-sys-color-secondary-container)",
  "--md-tabs-active-color": "var(--md-sys-color-on-secondary-container)"
}

export const Example = Html.component({
  name: "TabsHooks",
  model: Schema.Struct({ value: Schema.String }),
  message: Message
}).make({
  init: () => ({ value: "day" }),
  update: { SelectedTab: ($, { value }) => $.evolve({ value: () => value }) },
  view: (h, model) =>
    h.div(
      h.div.style({ ...pill, width: "360px" }).children(
        Tabs(h, {
          label: "Range",
          variant: "secondary",
          value: model.value,
          tabs: [
            { value: "day", label: "Day" },
            { value: "week", label: "Week" },
            { value: "month", label: "Month" }
          ],
          onSelect: (value) => Message.SelectedTab({ value })
        })
      )
    )
})

import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { Tabs } from "@nmnmcc/material/Tabs"

const Message = UiSchema.TaggedEnum({ SelectedTab: { tab: Schema.String } })

const sections = ["Top stories", "World", "Business", "Technology", "Science", "Health", "Sports", "Culture", "Travel"]

export const Example = Html.component({
  name: "TabsScrollable",
  model: Schema.Struct({ tab: Schema.String }),
  message: Message
}).make({
  init: () => ({ tab: "Top stories" }),
  update: {
    SelectedTab: ($, { tab }) => $.evolve({ tab: () => tab })
  },
  view: (h, model) =>
    h.div.style({ display: "block", width: "100%", maxWidth: "412px" }).children(
      Tabs(h, {
        label: "News sections",
        scrollable: true,
        value: model.tab,
        tabs: sections.map((section) => ({ value: section, label: section })),
        onSelect: (tab) => Message.SelectedTab({ tab })
      })
    )
})

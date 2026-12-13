import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { DividerSubhead } from "@nmnmcc/material/Divider"
import { List, ListItem } from "@nmnmcc/material/List"

export const Example = Html.component({
  name: "DividerSubheadExample",
  model: Schema.Null,
  message: UiSchema.TaggedEnum({})
}).make({
  init: () => null,
  update: {},
  view: (h) =>
    h.div
      .style({ flexDirection: "column", alignItems: "stretch", gap: "0", width: "320px" })
      .children(
        DividerSubhead(h, { label: "Today", level: 3 }),
        List(h, { label: "Today" }).children(ListItem(h, { headline: "Standup", supportingText: "09:30" })),
        DividerSubhead(h, { label: "Tomorrow", level: 3 }),
        List(h, { label: "Tomorrow" }).children(
          ListItem(h, { headline: "Design review", supportingText: "11:00" }),
          ListItem(h, { headline: "Release", supportingText: "16:00" })
        )
      )
})

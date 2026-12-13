import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { List, ListIcon, ListItem, ListMonogram } from "@nmnmcc/material/List"

export const Example = Html.component({
  name: "ListExample",
  model: Schema.Null,
  message: UiSchema.TaggedEnum({})
}).make({
  init: () => null,
  update: {},
  view: (h) =>
    h.div.style({ width: "360px" }).children(
      List(h, { label: "Recent activity", dividers: true })
        .style({ flex: "1" })
        .children(
          ListItem(h, { headline: "Photos backed up", leading: [ListIcon(h, "cloud_done")], trailingText: "2 min" }),
          ListItem(h, {
            headline: "Ada Lovelace",
            supportingText: "Shared the album “Harbour”",
            leading: [ListMonogram(h, { initial: "A" })]
          }),
          ListItem(h, {
            overline: "Invoice",
            headline: "March subscription",
            supportingText: "Paid with the card ending in 4242. A receipt was sent by email.",
            leading: [ListIcon(h, "receipt_long")],
            trailingText: "€4.99"
          })
        )
    )
})

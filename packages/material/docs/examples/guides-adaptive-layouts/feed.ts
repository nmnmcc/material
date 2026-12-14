import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { FeedLayout, feedRow } from "@nmnmcc/material/adaptive/FeedLayout"
import { Card } from "@nmnmcc/material/Card"
import { className } from "@nmnmcc/material/Typography"

const stories = ["Tides", "Dunes", "Fjords", "Reefs", "Glaciers", "Deltas"]

// One column in compact windows; from medium up, as many 240dp columns as fit.
export const Example = Html.component({
  name: "AdaptiveFeedExample",
  model: Schema.Null,
  message: UiSchema.TaggedEnum({})
}).make({
  init: () => null,
  update: {},
  view: (h) =>
    h.div.style({ display: "block", width: "100%" }).children(
      FeedLayout(h, {
        minItemWidth: 240,
        label: "Stories",
        items: stories.map((story, index) =>
          Card(h, { variant: "filled" })
            .key(story)
            // The first story takes a whole row to stand out.
            .attrs(index === 0 ? feedRow : {})
            .style({ padding: "16px", minBlockSize: "96px" })
            .children(h.h3.class(className("titleMedium")).children(story))
        )
      })
    )
})

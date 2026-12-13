import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { Button } from "@nmnmcc/material/Button"
import {
  Card,
  CardActions,
  CardContent,
  CardHeader,
  CardHeadline,
  CardMedia,
  CardSupportingText
} from "@nmnmcc/material/Card"
import { ListMonogram } from "@nmnmcc/material/List"

const Message = UiSchema.TaggedEnum({ ClickedBook: {}, ClickedCancel: {} })

export const Example = Html.component({
  name: "CardExample",
  model: Schema.Struct({ booked: Schema.Boolean }),
  message: Message
}).make({
  init: () => ({ booked: false }),
  update: {
    ClickedBook: ($) => $.evolve({ booked: () => true }),
    ClickedCancel: ($) => $.evolve({ booked: () => false })
  },
  view: (h, model) =>
    h.div(
      Card(h)
        .style({ width: "360px" })
        .children(
          CardHeader(h, {
            headline: "Harbour Café",
            subhead: "Open until 18:00",
            leading: [ListMonogram(h, { initial: "H" })]
          }),
          CardMedia(h),
          CardContent(h).children(
            CardHeadline(h, { title: "Table for two", subhead: "Saturday, 12:30" }),
            CardSupportingText(h).children(
              model.booked ? "Your table is booked. See you on Saturday." : "A window table with a view of the boats."
            ),
            CardActions(h).children(
              model.booked
                ? Button(h, { label: "Cancel booking", color: "outlined", onPress: Message.ClickedCancel() })
                : Button(h, { label: "Book", onPress: Message.ClickedBook() })
            )
          )
        )
    )
})

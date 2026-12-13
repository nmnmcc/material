import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { Card, CardAction, CardHeader, CardMedia } from "@nmnmcc/material/Card"
import { IconButton } from "@nmnmcc/material/IconButton"
import { ListMonogram } from "@nmnmcc/material/List"

const Message = UiSchema.TaggedEnum({ ClickedAlbum: {}, ClickedMore: {} })

export const Example = Html.component({
  name: "CardActionExample",
  model: Schema.Struct({ last: Schema.String }),
  message: Message
}).make({
  init: () => ({ last: "Nothing pressed yet" }),
  update: {
    ClickedAlbum: ($) => $.evolve({ last: () => "Opened the album" }),
    ClickedMore: ($) => $.evolve({ last: () => "Opened the menu" })
  },
  view: (h, model) =>
    h.div(
      Card(h, { variant: "outlined", layout: "horizontal" })
        .style({ width: "360px" })
        .children(
          CardAction(h, { label: "Open Glass Souls", onPress: Message.ClickedAlbum() }),
          CardHeader(h, {
            headline: "Glass Souls",
            subhead: "Ash & Static",
            leading: [ListMonogram(h, { initial: "G" })],
            trailing: [IconButton(h, { icon: "more_vert", ariaLabel: "More options", onPress: Message.ClickedMore() })]
          }),
          CardMedia(h)
        ),
      h.span(model.last)
    )
})

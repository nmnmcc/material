import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import {
  BottomAppBar,
  BottomAppBarScroll,
  initialBottomAppBarScroll,
  scrollBottomAppBar
} from "@nmnmcc/material/BottomAppBar"

const Message = UiSchema.TaggedEnum({ ScrolledContent: { top: Schema.Finite } })

export const Example = Html.component({
  name: "BottomAppBarHideOnScroll",
  model: Schema.Struct({ bar: BottomAppBarScroll }),
  message: Message
}).make({
  init: () => ({ bar: initialBottomAppBarScroll }),
  update: {
    ScrolledContent: ($, { top }) => $.evolve({ bar: (bar) => scrollBottomAppBar(bar, top) })
  },
  view: (h, model) =>
    h.div
      .style({
        display: "block",
        width: "100%",
        maxWidth: "412px",
        height: "360px",
        overflowY: "auto",
        outline: "1px solid var(--md-sys-color-outline-variant)"
      })
      .on("scroll", ({ top }) => Message.ScrolledContent({ top }))
      .children(
        Array.from({ length: 20 }, (_, i) =>
          h.p
            .key(String(i))
            .style({ padding: "0 16px" })
            .children(`Note ${i + 1}`)
        ),
        BottomAppBar(h, {
          label: "Note actions",
          actions: [
            { icon: "check_box", label: "New list" },
            { icon: "brush", label: "New drawing" }
          ],
          fab: { icon: "add", label: "New note" },
          hidden: model.bar.hidden
        })
      )
})

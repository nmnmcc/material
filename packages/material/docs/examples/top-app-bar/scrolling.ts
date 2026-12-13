import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { initialTopAppBarScroll, scrollTopAppBar, TopAppBar, TopAppBarScroll } from "@nmnmcc/material/TopAppBar"

const Message = UiSchema.TaggedEnum({ ScrolledContent: { top: Schema.Finite } })

const bar = { variant: "large", behavior: "exitUntilCollapsed" } as const

export const Example = Html.component({
  name: "TopAppBarScrolling",
  model: Schema.Struct({ appBar: TopAppBarScroll }),
  message: Message
}).make({
  init: () => ({ appBar: initialTopAppBarScroll }),
  update: {
    ScrolledContent: ($, { top }) => $.evolve({ appBar: (appBar) => scrollTopAppBar(appBar, top, bar) })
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
        TopAppBar(h, {
          variant: bar.variant,
          title: "Photos",
          headingLevel: 3,
          navigation: { icon: "arrow_back", label: "Back" },
          actions: [{ icon: "more_vert", label: "More options" }],
          scroll: model.appBar
        }),
        Array.from({ length: 20 }, (_, i) =>
          h.p
            .key(String(i))
            .style({ padding: "0 16px" })
            .children(`Photo ${i + 1}`)
        )
      )
})

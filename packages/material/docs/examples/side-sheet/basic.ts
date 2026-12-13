import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { Button } from "@nmnmcc/material/Button"
import { Checkbox } from "@nmnmcc/material/Checkbox"
import { List, ListItemLabel } from "@nmnmcc/material/List"
import { SideSheet } from "@nmnmcc/material/SideSheet"

const Message = UiSchema.TaggedEnum({
  ClickedFilters: {},
  ToggledOpenNow: { on: Schema.Boolean },
  ClickedApply: {},
  ClosedSheet: {}
})

export const Example = Html.component({
  name: "SideSheetExample",
  model: Schema.Struct({ open: Schema.Boolean, openNow: Schema.Boolean, applied: Schema.Boolean }),
  message: Message
}).make({
  init: () => ({ open: false, openNow: false, applied: false }),
  update: {
    ClickedFilters: ($) => $.evolve({ open: () => true }),
    ToggledOpenNow: ($, { on }) => $.evolve({ openNow: () => on }),
    ClickedApply: ($) => $.evolve({ open: () => false, applied: () => $.model.openNow }),
    ClosedSheet: ($) => $.evolve({ open: () => false })
  },
  view: (h, model) =>
    h.div(
      Button(h, { label: "Filters", icon: "filter_list", color: "tonal", onPress: Message.ClickedFilters() }),
      h.span(model.applied ? "Showing places open now" : "Showing all places"),
      SideSheet(h, {
        props: { open: model.open, headline: "Filters" },
        slots: {
          content: List(h, { label: "Filters" }).children(
            ListItemLabel(h, {
              headline: "Open now",
              trailing: [
                Checkbox(h, {
                  key: "open-now",
                  checked: model.openNow,
                  onToggle: (on) => Message.ToggledOpenNow({ on })
                })
              ]
            })
          ),
          actions: [
            Button(h, { label: "Apply", onPress: Message.ClickedApply() }),
            Button(h, { label: "Cancel", color: "outlined", onPress: Message.ClosedSheet() })
          ]
        },
        onEmit: {
          RequestedClose: () => Message.ClosedSheet(),
          RequestedBack: () => undefined,
          Settled: () => undefined
        }
      })
    )
})

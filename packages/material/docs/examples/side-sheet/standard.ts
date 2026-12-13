import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { Button } from "@nmnmcc/material/Button"
import { SideSheet } from "@nmnmcc/material/SideSheet"
import { className } from "@nmnmcc/material/Typography"

const Message = UiSchema.TaggedEnum({ ToggledDetails: {}, ClosedDetails: {} })

export const Example = Html.component({
  name: "SideSheetStandard",
  model: Schema.Struct({ open: Schema.Boolean }),
  message: Message
}).make({
  init: () => ({ open: true }),
  update: {
    ToggledDetails: ($) => $.evolve({ open: (open) => !open }),
    ClosedDetails: ($) => $.evolve({ open: () => false })
  },
  view: (h, model) =>
    h.div
      .style({
        alignItems: "stretch",
        flexWrap: "nowrap",
        gap: "0",
        width: "100%",
        height: "320px",
        border: "1px solid var(--md-sys-color-outline-variant)",
        borderRadius: "12px",
        overflow: "hidden"
      })
      .children(
        h.div
          .style({ flex: "1", padding: "24px", minWidth: "0" })
          .children(
            Button(h, { label: model.open ? "Hide details" : "Show details", onPress: Message.ToggledDetails() })
          ),
        SideSheet(h, {
          props: { open: model.open, modal: false, headline: "Details" },
          slots: {
            content: h.p.class(className("bodyMedium")).children("Created on 3 March. Shared with 4 people."),
            actions: []
          },
          onEmit: {
            RequestedClose: () => Message.ClosedDetails(),
            RequestedBack: () => undefined,
            Settled: () => undefined
          }
        })
      )
})

import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { BottomSheet } from "@nmnmcc/material/BottomSheet"
import { Button } from "@nmnmcc/material/Button"
import { List, ListIcon, ListItem } from "@nmnmcc/material/List"

const Message = UiSchema.TaggedEnum({ ToggledPlayer: {}, ClosedPlayer: {} })

export const Example = Html.component({
  name: "BottomSheetStandard",
  model: Schema.Struct({ open: Schema.Boolean }),
  message: Message
}).make({
  init: () => ({ open: false }),
  update: {
    ToggledPlayer: ($) => $.evolve({ open: (open) => !open }),
    ClosedPlayer: ($) => $.evolve({ open: () => false })
  },
  view: (h, model) =>
    h.div(
      Button(h, {
        label: model.open ? "Hide player" : "Show player",
        color: "outlined",
        onPress: Message.ToggledPlayer()
      }),
      BottomSheet(h, {
        props: { open: model.open, label: "Now playing", modal: false },
        slots: {
          content: List(h).children(
            ListItem(h, {
              headline: "Harbour Lights",
              supportingText: "Ash & Static",
              leading: [ListIcon(h, "music_note")]
            })
          )
        },
        onEmit: { RequestedClose: () => Message.ClosedPlayer(), Snapped: () => undefined, Settled: () => undefined }
      })
    )
})

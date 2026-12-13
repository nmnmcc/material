import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { DrawerSnapPoint } from "effect/ui/kit"
import { BottomSheet } from "@nmnmcc/material/BottomSheet"
import { Button } from "@nmnmcc/material/Button"
import { className } from "@nmnmcc/material/Typography"

const Message = UiSchema.TaggedEnum({
  ClickedDetails: {},
  SnappedSheet: { snapPoint: DrawerSnapPoint },
  ClosedSheet: {}
})

export const Example = Html.component({
  name: "BottomSheetDetents",
  model: Schema.Struct({ open: Schema.Boolean, snapPoint: DrawerSnapPoint }),
  message: Message
}).make({
  init: () => ({ open: false, snapPoint: 0.5 }),
  update: {
    ClickedDetails: ($) => $.evolve({ open: () => true, snapPoint: () => 0.5 }),
    SnappedSheet: ($, { snapPoint }) => $.evolve({ snapPoint: () => snapPoint }),
    ClosedSheet: ($) => $.evolve({ open: () => false })
  },
  view: (h, model) =>
    h.div(
      Button(h, { label: "Trail details", icon: "hiking", color: "tonal", onPress: Message.ClickedDetails() }),
      BottomSheet(h, {
        props: {
          open: model.open,
          label: "Trail details",
          snapPoints: [0.5, 1],
          snapPoint: model.snapPoint,
          snapLabels: ["Half open", "Fully open"]
        },
        slots: {
          // The content slot has no padding of its own.
          content: h.div.style({ paddingInline: "16px" }).children(
            Array.from({ length: 12 }, (_, i) =>
              h.p
                .key(`${i}`)
                .class(className("bodyLarge"))
                .children(`Stage ${i + 1}: 2.4 km, 180 m climb.`)
            )
          )
        },
        onEmit: {
          RequestedClose: () => Message.ClosedSheet(),
          Snapped: ({ snapPoint }) => Message.SnappedSheet({ snapPoint }),
          Settled: () => undefined
        }
      })
    )
})

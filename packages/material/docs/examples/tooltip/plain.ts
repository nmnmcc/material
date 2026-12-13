import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { TooltipProvider } from "effect/ui/kit"
import { IconButton } from "@nmnmcc/material/IconButton"
import { PlainTooltip } from "@nmnmcc/material/Tooltip"

const actions = [
  { icon: "bookmark", label: "Save to favorites" },
  { icon: "share", label: "Share" },
  { icon: "delete", label: "Move to trash" }
]

export const Example = Html.component({
  name: "PlainTooltipExample",
  model: Schema.Null,
  message: UiSchema.TaggedEnum({})
}).make({
  init: () => null,
  update: {},
  view: (h) =>
    // The provider keeps one tooltip on screen at a time.
    TooltipProvider(h, {
      props: {},
      view: () =>
        h.div(
          actions.map(({ icon, label }) =>
            PlainTooltip(h, {
              key: icon,
              props: {},
              view: (tooltip) =>
                tooltip
                  .anchor(h.span)
                  .children(
                    tooltip.trigger(IconButton(h, { icon, ariaLabel: label })),
                    tooltip.positioner(h.div).children(tooltip.popup(h.div).children(label))
                  )
            })
          )
        )
    })
})

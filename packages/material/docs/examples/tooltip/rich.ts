import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { Button } from "@nmnmcc/material/Button"
import { RichTooltip, RichTooltipSubhead, RichTooltipText } from "@nmnmcc/material/Tooltip"

export const Example = Html.component({
  name: "RichTooltipExample",
  model: Schema.Null,
  message: UiSchema.TaggedEnum({})
}).make({
  init: () => null,
  update: {},
  view: (h) =>
    h.div(
      RichTooltip(h, {
        props: {},
        view: (tooltip) =>
          tooltip
            .anchor(h.span)
            .children(
              tooltip.trigger(Button(h, { label: "Storage", icon: "cloud", color: "outlined" })),
              tooltip
                .positioner(h.div)
                .children(
                  tooltip
                    .popup(h.div)
                    .children(
                      RichTooltipSubhead(h, "Cloud storage"),
                      RichTooltipText(h, "Your files sync to the cloud whenever you're online.")
                    )
                )
            )
      })
    )
})

import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { Toolbar, ToolbarItem } from "@nmnmcc/material/Toolbar"

export const Example = Html.component({
  name: "ToolbarVertical",
  model: Schema.Null,
  message: UiSchema.TaggedEnum({})
}).make({
  init: () => null,
  update: {},
  view: (h) =>
    h.div(
      Toolbar(h, {
        label: "Zoom",
        orientation: "vertical",
        items: [
          ToolbarItem.IconButton({ id: "in", icon: "zoom_in", label: "Zoom in" }),
          ToolbarItem.IconButton({ id: "out", icon: "zoom_out", label: "Zoom out" }),
          ToolbarItem.IconButton({ id: "fit", icon: "fit_screen", label: "Fit to screen", style: "tonal" })
        ]
      })
    )
})

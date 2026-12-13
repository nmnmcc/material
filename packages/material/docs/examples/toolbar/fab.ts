import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { Button } from "@nmnmcc/material/Button"
import { Toolbar, ToolbarItem } from "@nmnmcc/material/Toolbar"

const Message = UiSchema.TaggedEnum({ ClickedFold: {} })

export const Example = Html.component({
  name: "ToolbarFab",
  model: Schema.Struct({ expanded: Schema.Boolean }),
  message: Message
}).make({
  init: () => ({ expanded: true }),
  update: {
    ClickedFold: ($) => $.evolve({ expanded: (expanded) => !expanded })
  },
  view: (h, model) =>
    h.div.style({ flexDirection: "column", alignItems: "flex-start" }).children(
      // The FAB stays put and the toolbar folds into it, so it sits at the end.
      h.div.style({ display: "flex", justifyContent: "flex-end", width: "320px" }).children(
        Toolbar(h, {
          label: "Drawing tools",
          color: "vibrant",
          expanded: model.expanded,
          items: [
            ToolbarItem.IconButton({ id: "brush", icon: "brush", label: "Brush" }),
            ToolbarItem.IconButton({ id: "eraser", icon: "ink_eraser", label: "Eraser" }),
            ToolbarItem.IconButton({ id: "shapes", icon: "category", label: "Shapes" })
          ],
          fab: { icon: "add", label: "New layer" }
        })
      ),
      Button(h, {
        label: model.expanded ? "Fold the toolbar" : "Unfold the toolbar",
        color: "text",
        onPress: Message.ClickedFold()
      })
    )
})

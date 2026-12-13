import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { Toolbar, ToolbarColor, ToolbarItem } from "@nmnmcc/material/Toolbar"

export const Example = Html.component({
  name: "ToolbarDocked",
  model: Schema.Null,
  message: UiSchema.TaggedEnum({})
}).make({
  init: () => null,
  update: {},
  view: (h) =>
    h.div.style({ flexDirection: "column", alignItems: "stretch", width: "100%", maxWidth: "412px" }).children(
      ToolbarColor.literals.map((color) =>
        Toolbar(h, {
          key: color,
          configuration: "docked",
          color,
          label: "Message actions",
          items: [
            ToolbarItem.IconButton({ id: "archive", icon: "archive", label: "Archive" }),
            ToolbarItem.IconButton({ id: "delete", icon: "delete", label: "Delete" }),
            ToolbarItem.IconButton({ id: "reply", icon: "reply", label: "Reply", style: "filled", width: "wide" }),
            ToolbarItem.IconButton({ id: "label", icon: "label", label: "Label" }),
            ToolbarItem.IconButton({ id: "more", icon: "more_vert", label: "More options" })
          ]
        }).key(color)
      )
    )
})

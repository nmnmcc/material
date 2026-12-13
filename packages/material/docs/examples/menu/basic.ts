import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { Button } from "@nmnmcc/material/Button"
import { Menu, MenuItem } from "@nmnmcc/material/Menu"

const items = [
  { value: "cut", label: "Cut", icon: "content_cut", shortcut: "⌘X" },
  { value: "copy", label: "Copy", icon: "content_copy", shortcut: "⌘C" },
  { value: "paste", label: "Paste", icon: "content_paste", shortcut: "⌘V" }
]

const Message = UiSchema.TaggedEnum({
  RequestedMenu: { open: Schema.Boolean },
  PickedItem: { value: Schema.String }
})

export const Example = Html.component({
  name: "MenuExample",
  model: Schema.Struct({ open: Schema.Boolean, picked: Schema.NullOr(Schema.String) }),
  message: Message
}).make({
  init: () => ({ open: false, picked: null }),
  update: {
    RequestedMenu: ($, { open }) => $.evolve({ open: () => open }),
    PickedItem: ($, { value }) => $.evolve({ picked: () => value })
  },
  view: (h, model) =>
    h.div(
      Menu(h, {
        key: "edit",
        props: { open: model.open, items },
        onEmit: (event) =>
          event._tag === "Picked"
            ? Message.PickedItem({ value: event.value })
            : event._tag === "RequestedOpen" || event._tag === "RequestedClose"
              ? Message.RequestedMenu({ open: event._tag === "RequestedOpen" })
              : undefined,
        view: (menu) =>
          h.div(
            menu.trigger({ element: Button(h, { label: "Edit", icon: "edit", color: "tonal" }) }),
            menu.positioner(h.div).children(
              menu.popup(h.div.attr("aria-label", "Edit")).children(
                items.map((item) =>
                  menu.item({
                    element: MenuItem(h, { label: item.label, leadingIcon: item.icon, trailingText: item.shortcut }),
                    value: item.value
                  })
                )
              )
            )
          )
      }),
      h.span(model.picked === null ? "Nothing picked" : `Picked: ${model.picked}`)
    )
})

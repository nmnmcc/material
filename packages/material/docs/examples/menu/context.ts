import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { Menu, MenuItem } from "@nmnmcc/material/Menu"

const items = [
  { value: "reply", label: "Reply", icon: "reply" },
  { value: "forward", label: "Forward", icon: "forward" },
  { value: "archive", label: "Archive", icon: "archive" }
]

const Message = UiSchema.TaggedEnum({
  RequestedMenu: { open: Schema.Boolean },
  PickedItem: { value: Schema.String }
})

export const Example = Html.component({
  name: "MenuContext",
  model: Schema.Struct({ open: Schema.Boolean, picked: Schema.NullOr(Schema.String) }),
  message: Message
}).make({
  init: () => ({ open: false, picked: null }),
  update: {
    RequestedMenu: ($, { open }) => $.evolve({ open: () => open }),
    PickedItem: ($, { value }) => $.evolve({ picked: () => value })
  },
  view: (h, model) =>
    Menu(h, {
      key: "message",
      props: { open: model.open, items },
      onEmit: (event) =>
        event._tag === "Picked"
          ? Message.PickedItem({ value: event.value })
          : event._tag === "RequestedOpen" || event._tag === "RequestedClose"
            ? Message.RequestedMenu({ open: event._tag === "RequestedOpen" })
            : undefined,
      view: (menu) =>
        h.div(
          menu
            .contextTrigger(h.div.style({ padding: "48px", border: "1px dashed var(--md-sys-color-outline)" }))
            .children(model.picked === null ? "Right-click or long-press here" : `Picked: ${model.picked}`),
          menu.positioner(h.div).children(
            menu.popup(h.div.attr("aria-label", "Message")).children(
              items.map((item) =>
                menu.item({
                  element: MenuItem(h, { label: item.label, leadingIcon: item.icon }),
                  value: item.value
                })
              )
            )
          )
        )
    })
})

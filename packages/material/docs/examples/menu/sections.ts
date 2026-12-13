import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { Button } from "@nmnmcc/material/Button"
import { Menu, MenuGroup, MenuGroupLabel, MenuItem } from "@nmnmcc/material/Menu"

const sorts = [
  { value: "name", label: "Name" },
  { value: "date", label: "Date modified" },
  { value: "size", label: "Size" }
]

const Message = UiSchema.TaggedEnum({
  RequestedMenu: { open: Schema.Boolean },
  PickedSort: { sort: Schema.String }
})

export const Example = Html.component({
  name: "MenuSections",
  model: Schema.Struct({ open: Schema.Boolean, sort: Schema.String }),
  message: Message
}).make({
  init: () => ({ open: false, sort: "name" }),
  update: {
    RequestedMenu: ($, { open }) => $.evolve({ open: () => open }),
    PickedSort: ($, { sort }) => $.evolve({ sort: () => sort })
  },
  view: (h, model) =>
    Menu(h, {
      key: "sort",
      props: {
        open: model.open,
        color: "vibrant",
        items: [
          ...sorts.map((sort) => ({ ...sort, checked: sort.value === model.sort })),
          { value: "help", label: "Help" }
        ]
      },
      onEmit: (event) =>
        event._tag === "Picked"
          ? event.value === "help"
            ? undefined
            : Message.PickedSort({ sort: event.value })
          : event._tag === "RequestedOpen" || event._tag === "RequestedClose"
            ? Message.RequestedMenu({ open: event._tag === "RequestedOpen" })
            : undefined,
      view: (menu) =>
        h.div(
          menu.trigger({ element: Button(h, { label: "Sort", icon: "sort" }) }),
          menu.positioner(h.div).children(
            menu.popup(h.div.attr("aria-label", "Sort")).children(
              menu.group({ element: MenuGroup(h), group: "sort" }).children(
                menu.groupLabel({ element: MenuGroupLabel(h, "Sort by"), group: "sort" }),
                menu.radioGroup(h.div).children(
                  sorts.map((sort) =>
                    menu.radioItem({
                      element: MenuItem(h, {
                        label: sort.label,
                        leadingIcon: sort.value === model.sort ? "check" : undefined,
                        indent: sort.value !== model.sort
                      }),
                      value: sort.value,
                      closeOnClick: true
                    })
                  )
                )
              ),
              menu
                .group({ element: MenuGroup(h), group: "more" })
                .children(menu.item({ element: MenuItem(h, { label: "Help", leadingIcon: "help" }), value: "help" }))
            )
          )
        )
    })
})

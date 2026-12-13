import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import type { FabSize } from "@nmnmcc/material/Fab"
import { FabMenu, type FabMenuColor, type FabMenuItem } from "@nmnmcc/material/FabMenu"
import { DemoPage, DemoSection } from "./DemoPage.ts"

const FabMenuDemoMessage = UiSchema.TaggedEnum({
  PickedItem: { value: Schema.String }
})

const colors: ReadonlyArray<FabMenuColor> = ["primary", "secondary", "tertiary"]
const sizes: ReadonlyArray<FabSize> = ["default", "medium", "large"]

const items: ReadonlyArray<FabMenuItem> = [
  { value: "first", label: "First", icon: "edit_note" },
  { value: "second", label: "Second", icon: "checklist" },
  { value: "third", label: "Third", icon: "photo_camera" }
]

const manyItems: ReadonlyArray<FabMenuItem> = [
  { value: "note", label: "Note", icon: "edit_note" },
  { value: "list", label: "Checklist", icon: "checklist" },
  { value: "photo", label: "Photo", icon: "photo_camera" },
  { value: "voice", label: "Voice memo", icon: "mic" },
  { value: "drawing", label: "Drawing", icon: "draw", disabled: true },
  { value: "link", label: "Link", icon: "link" }
]

export const FabMenuDemo = Html.component({
  name: "FabMenuDemo",
  model: Schema.Struct({ picked: Schema.NullOr(Schema.String) }),
  message: FabMenuDemoMessage
}).make({
  init: () => ({ picked: null }),
  update: { PickedItem: ($, { value }) => $.evolve({ picked: value }) },
  view: (h, model) =>
    DemoPage(h, { title: "FAB menu" }).children(
      ...colors.map((color) =>
        DemoSection(h, {
          title: `Closed · ${color}`,
          id: `fab-menu-${color}`,
          children: sizes.map((size) =>
            h.div.attr("data-demo", `closed-${color}-${size}`).children(
              FabMenu(h, {
                key: `${color}-${size}`,
                props: { icon: "add", ariaLabel: "Create", items, color, size },
                onEmit: { Picked: ({ value }) => FabMenuDemoMessage.PickedItem({ value }) }
              })
            )
          )
        })
      ),
      // One menu open at a time: a press outside an open menu closes it.
      DemoSection(h, {
        title: "Open",
        id: "fab-menu-open",
        children: [
          h.div
            .style({ paddingTop: "200px", width: "320px", display: "flex", justifyContent: "flex-end" })
            .attr("data-demo", "open-primary")
            .children(
              FabMenu(h, {
                key: "open-primary",
                props: { icon: "add", ariaLabel: "Create", items, color: "primary", initialOpen: true },
                onEmit: { Picked: ({ value }) => FabMenuDemoMessage.PickedItem({ value }) }
              })
            )
        ]
      }),
      DemoSection(h, {
        title: "Six items, one disabled",
        children: [
          h.div.attr("data-demo", "many").children(
            FabMenu(h, {
              key: "many",
              props: { icon: "edit", ariaLabel: "New", items: manyItems, color: "tertiary", size: "large" },
              onEmit: { Picked: ({ value }) => FabMenuDemoMessage.PickedItem({ value }) }
            })
          )
        ]
      }),
      h.p.attr("role", "status").children(model.picked === null ? "Nothing picked" : `Picked ${model.picked}`)
    )
})

import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { Switch, type SwitchIcons } from "@nmnmcc/material/Switch"
import { DemoPage, DemoSection } from "./DemoPage.ts"

const SwitchDemoMessage = UiSchema.TaggedEnum({
  ToggledSwitch: { id: Schema.String, checked: Schema.Boolean }
})

const iconModes: ReadonlyArray<SwitchIcons> = ["none", "selected", "both"]
const iconTitles: Record<SwitchIcons, string> = {
  none: "Without icons",
  selected: "Icon when selected",
  both: "Icons in both states"
}

const toggle = (id: string) => (checked: boolean) => SwitchDemoMessage.ToggledSwitch({ id, checked })

export const SwitchDemo = Html.component({
  name: "SwitchDemo",
  model: Schema.Struct({ on: Schema.Record(Schema.String, Schema.Boolean) }),
  message: SwitchDemoMessage
}).make({
  init: () => ({
    on: {
      "none-on": true,
      "selected-on": true,
      "both-on": true,
      wifi: true,
      bluetooth: false
    }
  }),
  update: {
    ToggledSwitch: ($, { checked, id }) => $.evolve({ on: (on) => ({ ...on, [id]: checked }) })
  },
  view: (h, model) => {
    return DemoPage(h, { title: "Switch" }).children(
      ...iconModes.map((icons) =>
        DemoSection(h, {
          title: iconTitles[icons],
          id: `switch-${icons}`,
          children: [
            ...(["off", "on"] as const).map((state) => {
              const id = `${icons}-${state}`
              return h.span.attr("data-demo", id).children(
                Switch(h, {
                  key: id,
                  ariaLabel: `${iconTitles[icons]}, ${state === "on" ? "selected" : "unselected"}`,
                  icons,
                  checked: model.on[id] === true,
                  onToggle: toggle(id)
                })
              )
            }),
            ...(["off", "on"] as const).map((state) =>
              h.span.attr("data-demo", `${icons}-disabled-${state}`).children(
                Switch(h, {
                  ariaLabel: `${iconTitles[icons]}, disabled ${state === "on" ? "selected" : "unselected"}`,
                  icons,
                  checked: state === "on",
                  disabled: true
                })
              )
            )
          ]
        })
      ),
      DemoSection(h, {
        title: "With labels",
        id: "switch-labels",
        children: [
          h.div.class("demo-column").children(
            h.span.attr("data-demo", "label-wifi").children(
              Switch(h, {
                label: "Wi-Fi",
                icons: "selected",
                checked: model.on["wifi"] === true,
                onToggle: toggle("wifi")
              })
            ),
            h.span.attr("data-demo", "label-bluetooth").children(
              Switch(h, {
                label: "Bluetooth",
                checked: model.on["bluetooth"] === true,
                onToggle: toggle("bluetooth")
              })
            ),
            h.span
              .attr("data-demo", "label-disabled")
              .children(Switch(h, { label: "Airplane mode", checked: false, disabled: true }))
          )
        ]
      })
    )
  }
})

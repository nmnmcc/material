import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { Checkbox, CheckboxGroup } from "@nmnmcc/material/Checkbox"
import { DemoPage, DemoSection } from "./DemoPage.ts"

const Mark = Schema.Literals(["unchecked", "checked", "indeterminate"])
type Mark = typeof Mark.Type

const CheckboxDemoMessage = UiSchema.TaggedEnum({
  ToggledCheckbox: { id: Schema.String, checked: Schema.Boolean },
  UpdatedToppings: { value: Schema.Array(Schema.String) }
})

const marks: ReadonlyArray<Mark> = ["unchecked", "checked", "indeterminate"]
const toppings = ["cheese", "olives", "basil"]
const toppingLabels: Record<string, string> = { cheese: "Cheese", olives: "Olives", basil: "Basil" }

const next = (mark: Mark, checked: boolean): Mark => (mark === "indeterminate" || checked ? "checked" : "unchecked")

export const CheckboxDemo = Html.component({
  name: "CheckboxDemo",
  model: Schema.Struct({
    marks: Schema.Record(Schema.String, Mark),
    toppings: Schema.Array(Schema.String)
  }),
  message: CheckboxDemoMessage
}).make({
  init: () => ({
    marks: {
      "normal-unchecked": "unchecked",
      "normal-checked": "checked",
      "normal-indeterminate": "indeterminate",
      "error-unchecked": "unchecked",
      "error-checked": "checked",
      "error-indeterminate": "indeterminate",
      "label-email": "checked",
      "label-sms": "unchecked"
    },
    toppings: ["cheese"]
  }),
  update: {
    ToggledCheckbox: ($, { checked, id }) =>
      $.evolve({ marks: (current) => ({ ...current, [id]: next(current[id] ?? "unchecked", checked) }) }),
    UpdatedToppings: ($, { value }) => $.evolve({ toppings: value })
  },
  view: (h, model) => {
    const interactive = (id: string, error: boolean) => {
      const mark = model.marks[id] ?? "unchecked"
      return Checkbox(h, {
        key: id,
        ariaLabel: `${error ? "Error" : "Normal"} ${mark}`,
        checked: mark === "checked",
        indeterminate: mark === "indeterminate",
        error,
        onToggle: (checked) => CheckboxDemoMessage.ToggledCheckbox({ id, checked })
      })
    }
    return DemoPage(h, { title: "Checkbox" }).children(
      DemoSection(h, {
        title: "Enabled",
        id: "checkbox-enabled",
        children: marks.map((mark) =>
          h.span.attr("data-demo", `enabled-${mark}`).children(interactive(`normal-${mark}`, false))
        )
      }),
      DemoSection(h, {
        title: "Error",
        id: "checkbox-error",
        children: marks.map((mark) =>
          h.span.attr("data-demo", `error-${mark}`).children(interactive(`error-${mark}`, true))
        )
      }),
      DemoSection(h, {
        title: "Disabled",
        id: "checkbox-disabled",
        children: marks.flatMap((mark) => [
          h.span.attr("data-demo", `disabled-${mark}`).children(
            Checkbox(h, {
              key: `disabled-${mark}`,
              ariaLabel: `Disabled ${mark}`,
              checked: mark === "checked",
              indeterminate: mark === "indeterminate",
              disabled: true
            })
          ),
          h.span.attr("data-demo", `disabled-error-${mark}`).children(
            Checkbox(h, {
              key: `disabled-error-${mark}`,
              ariaLabel: `Disabled error ${mark}`,
              checked: mark === "checked",
              indeterminate: mark === "indeterminate",
              error: true,
              disabled: true
            })
          )
        ])
      }),
      DemoSection(h, {
        title: "With labels",
        id: "checkbox-labels",
        children: [
          h.div.class("demo-column").children(
            ...(["email", "sms"] as const).map((channel) => {
              const id = `label-${channel}`
              return h.span.attr("data-demo", id).children(
                Checkbox(h, {
                  key: id,
                  label: channel === "email" ? "Email me updates" : "Text me updates",
                  checked: model.marks[id] === "checked",
                  onToggle: (checked) => CheckboxDemoMessage.ToggledCheckbox({ id, checked })
                })
              )
            }),
            h.span
              .attr("data-demo", "label-disabled")
              .children(Checkbox(h, { key: "label-disabled", label: "Unavailable option", disabled: true }))
          )
        ]
      }),
      DemoSection(h, {
        title: "Group with a parent checkbox",
        id: "checkbox-group",
        children: [
          h.div.attr("data-demo", "group").children(
            CheckboxGroup(h, {
              key: "toppings",
              label: "Toppings",
              value: model.toppings,
              allValues: toppings,
              name: "topping",
              onUpdate: (value) => CheckboxDemoMessage.UpdatedToppings({ value }),
              children: [
                Checkbox(h, { key: "all", parent: true, label: "All toppings" }),
                h.div
                  .class("demo-column")
                  .style({ paddingInlineStart: "32px", gap: "0" })
                  .children(
                    toppings.map((topping) =>
                      Checkbox(h, { key: topping, value: topping, label: toppingLabels[topping] ?? topping })
                    )
                  )
              ]
            })
          )
        ]
      })
    )
  }
})

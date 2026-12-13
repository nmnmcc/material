import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { TextField, type TextFieldOptions, type TextFieldStyle, type TextFieldType } from "@nmnmcc/material/TextField"
import { DemoPage, DemoSection } from "./DemoPage.ts"

const TextFieldsDemoMessage = UiSchema.TaggedEnum({
  UpdatedField: { id: Schema.String, value: Schema.String },
  ClearedField: { id: Schema.String },
  ToggledPassword: { id: Schema.String },
  LeftField: { id: Schema.String }
})

const Model = Schema.Struct({
  values: Schema.Record(Schema.String, Schema.String),
  visible: Schema.Array(Schema.String),
  left: Schema.Array(Schema.String)
})

const styles: ReadonlyArray<TextFieldStyle> = ["filled", "outlined"]

const initial: Record<string, string> = Object.fromEntries(
  styles.flatMap((style) => [
    [`${style}-populated`, "Input"],
    [`${style}-error`, "Input"],
    [`${style}-disabled-populated`, "Input"],
    [`${style}-read-only`, "Read-only value"],
    [`${style}-clear`, "Clear me"],
    [`${style}-password`, "hunter2hunter2"],
    [`${style}-price`, "24.99"],
    [`${style}-multiline`, "A multi-line field grows with its text.\nUp to five lines, then it scrolls."],
    [`${style}-counter`, "Ada"]
  ])
)

const types: ReadonlyArray<{ readonly type: TextFieldType; readonly label: string; readonly icon?: string }> = [
  { type: "email", label: "Email", icon: "mail" },
  { type: "password", label: "Password", icon: "lock" },
  { type: "number", label: "Quantity", icon: "tag" },
  { type: "tel", label: "Phone", icon: "call" },
  { type: "url", label: "Website", icon: "link" },
  { type: "search", label: "Search", icon: "search" },
  // Date and time show the picker's trailing icon button instead.
  { type: "date", label: "Date" },
  { type: "time", label: "Time" }
]

export const TextFieldsDemo = Html.component({
  name: "TextFieldsDemo",
  model: Model,
  message: TextFieldsDemoMessage
}).make({
  init: () => ({ values: initial, visible: [], left: [] }),
  update: {
    UpdatedField: ($, { id, value }) => $.evolve({ values: (values) => ({ ...values, [id]: value }) }),
    ClearedField: ($, { id }) => $.evolve({ values: (values) => ({ ...values, [id]: "" }) }),
    ToggledPassword: ($, { id }) =>
      $.evolve({ visible: (visible) => (visible.includes(id) ? visible.filter((v) => v !== id) : [...visible, id]) }),
    LeftField: ($, { id }) => $.evolve({ left: (left) => (left.includes(id) ? left : [...left, id]) })
  },
  view: (h, model) => {
    const valueAt = (id: string) => model.values[id] ?? ""
    const field = (
      id: string,
      options: Omit<TextFieldOptions<typeof TextFieldsDemoMessage.Type>, "key" | "value" | "onUpdate">
    ) =>
      h.div
        .attr("data-demo", id)
        .style({ alignSelf: "flex-start" })
        .children(
          TextField(h, {
            key: id,
            value: valueAt(id),
            onUpdate: (value) => TextFieldsDemoMessage.UpdatedField({ id, value }),
            ...options
          })
        )

    const section = (style: TextFieldStyle) => [
      DemoSection(h, {
        title: `${style} · states`,
        id: `text-field-${style}-states`,
        children: [
          field(`${style}-enabled`, { style, label: "Label", supportingText: "Supporting text" }),
          field(`${style}-populated`, { style, label: "Label", supportingText: "Supporting text" }),
          field(`${style}-placeholder`, {
            style,
            label: "Label",
            placeholder: "Placeholder",
            supportingText: "Focus to see the placeholder"
          }),
          field(`${style}-error`, {
            style,
            label: "Label",
            error: true,
            errorText: "Error message",
            supportingText: "Supporting text"
          }),
          field(`${style}-error-empty`, { style, label: "Label", error: true, errorText: "Required" }),
          field(`${style}-disabled`, { style, label: "Label", disabled: true, supportingText: "Supporting text" }),
          field(`${style}-disabled-populated`, {
            style,
            label: "Label",
            disabled: true,
            supportingText: "Supporting text"
          }),
          field(`${style}-read-only`, { style, label: "Label", readOnly: true, supportingText: "Read-only" }),
          field(`${style}-required`, { style, label: "Label", required: true, supportingText: "*Required" }),
          field(`${style}-no-label`, { style, ariaLabel: "No label", placeholder: "Placeholder" })
        ]
      }),
      DemoSection(h, {
        title: `${style} · icons, prefix, suffix and counter`,
        id: `text-field-${style}-icons`,
        children: [
          field(`${style}-leading`, { style, label: "Label", leading: "search", supportingText: "Leading icon" }),
          field(`${style}-trailing`, { style, label: "Label", trailing: "info", supportingText: "Trailing icon" }),
          field(`${style}-both`, { style, label: "Label", leading: "search", trailing: "info" }),
          field(`${style}-clear`, {
            style,
            label: "Search",
            leading: "search",
            trailing:
              valueAt(`${style}-clear`) === ""
                ? undefined
                : {
                    icon: "cancel",
                    label: "Clear",
                    onPress: TextFieldsDemoMessage.ClearedField({ id: `${style}-clear` })
                  }
          }),
          field(`${style}-password`, {
            style,
            label: "Password",
            type: model.visible.includes(`${style}-password`) ? "text" : "password",
            autocomplete: "new-password",
            trailing: {
              icon: model.visible.includes(`${style}-password`) ? "visibility_off" : "visibility",
              label: model.visible.includes(`${style}-password`) ? "Hide password" : "Show password",
              onPress: TextFieldsDemoMessage.ToggledPassword({ id: `${style}-password` })
            }
          }),
          field(`${style}-error-trailing`, {
            style,
            label: "Label",
            leading: "person",
            trailing: "info",
            error: true,
            errorText: "The error icon replaces a trailing icon"
          }),
          field(`${style}-price`, {
            style,
            label: "Price",
            prefix: "$",
            prefixLabel: "dollars",
            suffix: "USD",
            suffixLabel: "US dollars",
            type: "number",
            inputMode: "decimal"
          }),
          field(`${style}-weight`, { style, label: "Weight", suffix: "kg", inputMode: "decimal" }),
          field(`${style}-counter`, {
            style,
            label: "Username",
            maxLength: 20,
            supportingText: "Letters and digits"
          })
        ]
      }),
      DemoSection(h, {
        title: `${style} · multi-line`,
        id: `text-field-${style}-multiline`,
        children: [
          field(`${style}-multiline`, {
            style,
            label: "Message",
            multiline: true,
            maxRows: 5,
            supportingText: "Grows up to five lines"
          }),
          field(`${style}-multiline-rows`, {
            style,
            label: "Notes",
            multiline: true,
            rows: 3,
            maxLength: 200
          })
        ]
      }),
      DemoSection(h, {
        title: `${style} · input types`,
        id: `text-field-${style}-types`,
        children: types.map(({ icon, label, type }) =>
          field(`${style}-type-${type}`, {
            style,
            label,
            type,
            leading: icon,
            onBlur: TextFieldsDemoMessage.LeftField({ id: `${style}-type-${type}` }),
            error:
              type === "email" &&
              model.left.includes(`${style}-type-email`) &&
              !/^[^@\s]+@[^@\s]+$/.test(valueAt(`${style}-type-email`)),
            errorText: "Enter an email address"
          })
        )
      })
    ]

    return DemoPage(h, { title: "Text fields" }).children(
      ...section("filled"),
      ...section("outlined"),
      DemoSection(h, {
        title: "Full width",
        children: [
          h.div
            .attr("data-demo", "full-width")
            .style({ inlineSize: "100%" })
            .children(
              TextField(h, {
                key: "full-width",
                style: "outlined",
                label: "Full width",
                fullWidth: true,
                value: valueAt("full-width"),
                onUpdate: (value) => TextFieldsDemoMessage.UpdatedField({ id: "full-width", value })
              })
            )
        ]
      })
    )
  }
})

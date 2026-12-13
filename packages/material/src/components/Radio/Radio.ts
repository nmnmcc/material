/**
 * Radio buttons: pick one option of a set, on the kit `RadioGroup`.
 *
 * @see https://m3.material.io/components/radio-button/specs
 *
 * **Anatomy** Each radio is a `<button role="radio">`, the 40dp state layer
 * around the 20dp icon; with a `label`, inside a `<label>`.
 *
 * **Behaviour** The caller owns `value` and stores what `onPick` reports. The
 * group only tracks whether focus is inside it. For radios in a layout of your
 * own, draw the kit `RadioGroup` and place `Radio`s.
 *
 * **Accessibility** One tab stop; the arrow keys move and pick, swapped in
 * right-to-left layouts. With nothing picked, Shift+Tab enters on the last.
 *
 * **Deviations** `error`, which the spec lacks, takes the error color role.
 *
 * @example
 * ```ts
 * import { Schema } from "effect"
 * import { UiSchema } from "effect/ui"
 * import { Html } from "effect/ui/html"
 * import { RadioGroup } from "@nmnmcc/material/Radio"
 *
 * const OrderMessage = UiSchema.TaggedEnum({ PickedSize: { size: Schema.String } })
 *
 * export const Order = Html.component({
 *   name: "Order",
 *   model: Schema.Struct({ size: Schema.NullOr(Schema.String) }),
 *   message: OrderMessage
 * }).make({
 *   init: () => ({ size: null }),
 *   update: { PickedSize: ($, { size }) => $.evolve({ size }) },
 *   view: (h, model) =>
 *     RadioGroup(h, {
 *       label: "Size",
 *       value: model.size,
 *       items: [
 *         { value: "small", label: "Small" },
 *         { value: "large", label: "Large" }
 *       ],
 *       onPick: (size) => OrderMessage.PickedSize({ size })
 *     })
 * })
 * ```
 *
 * @since 0.1.0
 */
import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { RadioGroup as KitRadioGroup } from "effect/ui/kit"
import { Ripple, TouchTarget } from "../../Ripple.ts"

/**
 * How the radios of a group are laid out: stacked, or in a wrapping row.
 *
 * @category schemas
 * @since 0.1.0
 */
export const RadioOrientation = Schema.Literals(["vertical", "horizontal"])

/**
 * How a radio group lays out its radios: `vertical` or `horizontal`.
 *
 * @category models
 * @since 0.1.0
 */
export type RadioOrientation = typeof RadioOrientation.Type

/**
 * One radio of a group: its `value`, its visible `label` (or `ariaLabel`
 * when it has none) and whether it is disabled.
 *
 * @category schemas
 * @since 0.1.0
 */
export const RadioItem = Schema.Struct({
  value: Schema.String,
  label: Schema.optional(Schema.String),
  ariaLabel: Schema.optional(Schema.String),
  disabled: Schema.optional(Schema.Boolean)
})

/**
 * One radio of a group: its value, label and disabled state.
 *
 * @category models
 * @since 0.1.0
 */
export type RadioItem = typeof RadioItem.Type

/**
 * The parts the kit `RadioGroup` gives its `view`.
 *
 * @category models
 * @since 0.1.0
 */
export type RadioGroupParts = Parameters<Parameters<typeof KitRadioGroup>[1]["view"]>[0]

/**
 * What `Radio` takes: the radio's `value` in the group, its visible `label` or
 * its `ariaLabel`, and `tabStop` to add it to the Tab order.
 *
 * @category models
 * @since 0.1.0
 */
export interface RadioOptions {
  readonly value: string
  readonly label?: string | undefined
  readonly ariaLabel?: string | undefined
  readonly tabStop?: boolean | undefined
}

/**
 * One Material radio inside a kit `RadioGroup`'s `view`, from the group's
 * parts. With a `label`, it comes wrapped in its `<label>`.
 *
 * @category components
 * @since 0.1.0
 */
export const Radio = <M>(h: Html.H<M>, radioGroup: RadioGroupParts, options: RadioOptions) => {
  const control = radioGroup.radio({
    element: h.button
      .class("md-radio", "md-interactive")
      .attrs({
        "aria-label": options.label === undefined ? options.ariaLabel : undefined,
        "data-error": radioGroup.invalid ? "" : undefined
      })
      .children(
        Ripple(h),
        TouchTarget(h),
        h.span
          .class("md-radio__icon")
          .children(
            h.span.class("md-radio__ring"),
            radioGroup.indicator({ element: h.span.class("md-radio__dot"), value: options.value })
          )
      ),
    value: options.value
  })
  const stop = options.tabStop === true ? control.attr("tabindex", "0") : control
  return options.label === undefined
    ? stop
    : h.label
        .class("md-radio-field")
        .key(options.value)
        .children(stop, h.span.class("md-radio-field__label").children(options.label))
}

/**
 * What a radio group takes.
 *
 * - `key`: tells groups under one parent apart; `name`, `labelledBy` or
 *   `label` stand in for it.
 * - `label`: the group's accessible name (or `labelledBy`, an element id).
 * - `value`: the picked radio's value, or `null`. The caller owns it.
 * - `items`: the radios, in order.
 * - `error`: the error colors and `aria-invalid` on the group.
 * - `disabled`, `readOnly`, `required`, `name`, `form`: as on the kit
 *   `RadioGroup`.
 * - `orientation`: `"vertical"` by default.
 * - `onPick`: the message a click or an arrow key sends, with the value.
 *
 * @category models
 * @since 0.1.0
 */
export interface RadioGroupOptions<M> {
  readonly key?: string | undefined
  readonly label?: string | undefined
  readonly labelledBy?: string | undefined
  readonly value: string | null
  readonly items: ReadonlyArray<RadioItem>
  readonly error?: boolean | undefined
  readonly disabled?: boolean | undefined
  readonly readOnly?: boolean | undefined
  readonly required?: boolean | undefined
  readonly name?: string | undefined
  readonly form?: string | undefined
  readonly orientation?: RadioOrientation | undefined
  readonly onPick?: ((value: string) => M) | undefined
}

const Props = Schema.Struct({
  label: Schema.optional(Schema.String),
  labelledBy: Schema.optional(Schema.String),
  value: Schema.NullOr(Schema.String),
  items: Schema.Array(RadioItem),
  error: Schema.optional(Schema.Boolean),
  disabled: Schema.optional(Schema.Boolean),
  readOnly: Schema.optional(Schema.Boolean),
  required: Schema.optional(Schema.Boolean),
  name: Schema.optional(Schema.String),
  form: Schema.optional(Schema.String),
  orientation: Schema.optional(RadioOrientation)
})

const Message = UiSchema.TaggedEnum({
  PickedRadio: { value: Schema.String },
  EnteredGroup: {},
  LeftGroup: {}
})

const Events = UiSchema.TaggedEnum({ Picked: { value: Schema.String } })

const RadioGroupView = Html.component({
  name: "RadioGroup",
  props: Props,
  model: Schema.Struct({ within: Schema.Boolean }),
  message: Message,
  events: Events
}).make({
  init: () => ({ within: false }),
  update: {
    PickedRadio: ($, { value }) => $.emit(Events.Picked({ value })),
    EnteredGroup: ($) => $.evolve({ within: () => true }),
    LeftGroup: ($) => $.evolve({ within: () => false })
  },
  view: (h, model) => {
    const props = h.props
    // With nothing picked the kit's one tab stop is the first radio. Native
    // radios also take Shift+Tab on the last, so both are stops until focus
    // is inside.
    const last =
      props.value === null && !model.within && props.disabled !== true
        ? props.items.findLast((item) => item.disabled !== true)?.value
        : undefined
    return KitRadioGroup(h, {
      props: {
        value: props.value,
        items: props.items.map((item) => ({ value: item.value, disabled: item.disabled })),
        disabled: props.disabled,
        readOnly: props.readOnly,
        required: props.required,
        invalid: props.error,
        name: props.name,
        form: props.form
      },
      onEmit: { Picked: ({ value }) => Message.PickedRadio({ value }) },
      view: (radioGroup) =>
        radioGroup
          .root(
            h.div
              .class("md-radio-group", `md-radio-group--${props.orientation ?? "vertical"}`)
              .attrs({ "aria-label": props.label, "aria-labelledby": props.labelledBy })
              .on("focusin", ({ within }) => (within ? undefined : Message.EnteredGroup()))
              .on("focusout", ({ within }) => (within ? undefined : Message.LeftGroup()))
          )
          .children(
            props.items.map((item) =>
              Radio(h, radioGroup, {
                value: item.value,
                label: item.label,
                ariaLabel: item.ariaLabel,
                tabStop: item.value === last
              })
            )
          )
    })
  }
})

/**
 * A group of labelled radio buttons.
 *
 * @category components
 * @since 0.1.0
 */
export const RadioGroup = <M>(h: Html.H<M>, options: RadioGroupOptions<M>) => {
  const { key, onPick, ...props } = options
  return RadioGroupView(h, {
    // Sibling instances need keys; a group's name tells them apart well enough.
    key: key ?? props.name ?? props.labelledBy ?? props.label,
    props,
    onEmit: { Picked: ({ value }) => onPick?.(value) }
  })
}

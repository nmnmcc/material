/**
 * Text field: filled or outlined, single-line or multi-line, on the kit
 * `Field`.
 *
 * @see https://m3.material.io/components/text-fields/specs
 *
 * **Anatomy** `md-text-field` holds the container (active indicator, or an
 * outline with a notch), the label, icons or `IconButton`s, prefix, native
 * control and suffix, then the supporting or error text and the counter. The
 * label has two copies, at rest and floated, so each is set in real type.
 *
 * **Behaviour** The caller owns the value and stores what `onUpdate` reports;
 * the kit `Field` tracks focus. A view with several fields gives each a `key`.
 *
 * **Accessibility** The label names the control; affixes, supporting text,
 * counter and error describe it, and the error is an alert with `aria-invalid`.
 *
 * @example
 * ```ts
 * import { Schema } from "effect"
 * import { UiSchema } from "effect/ui"
 * import { Html } from "effect/ui/html"
 * import { TextField } from "@nmnmcc/material/TextField"
 *
 * const SignUpMessage = UiSchema.TaggedEnum({ UpdatedEmail: { email: Schema.String } })
 *
 * export const SignUp = Html.component({
 *   name: "SignUp",
 *   model: Schema.Struct({ email: Schema.String }),
 *   message: SignUpMessage
 * }).make({
 *   init: () => ({ email: "" }),
 *   update: { UpdatedEmail: ($, { email }) => $.evolve({ email }) },
 *   view: (h, model) =>
 *     TextField(h, {
 *       key: "email",
 *       label: "Email",
 *       type: "email",
 *       style: "outlined",
 *       value: model.email,
 *       supportingText: "We never share it",
 *       onUpdate: (email) => SignUpMessage.UpdatedEmail({ email })
 *     })
 * })
 * ```
 *
 * @since 0.1.0
 */
import { Effect, Schema, Stream } from "effect"
import { Component, Mount } from "effect/ui"
import type { Html } from "effect/ui/html"
import { Field, Input } from "effect/ui/kit"
import { Icon, type IconInput } from "../../Icon.ts"
import { IconButton, ToggleIconButton } from "../IconButton/IconButton.ts"

/**
 * The two styles: a filled container with an active indicator, or an
 * outline whose notch holds the floating label.
 *
 * @category schemas
 * @since 0.1.0
 */
export const TextFieldStyle = Schema.Literals(["filled", "outlined"])

/**
 * The style of a text field: filled or outlined.
 *
 * @category models
 * @since 0.1.0
 */
export type TextFieldStyle = typeof TextFieldStyle.Type

/**
 * The input types a text field takes. Date and time types always float the
 * label, because the browser draws their format in the field.
 *
 * @category schemas
 * @since 0.1.0
 */
export const TextFieldType = Schema.Literals([
  "text",
  "email",
  "password",
  "number",
  "search",
  "tel",
  "url",
  "date",
  "time",
  "datetime-local",
  "month",
  "week"
])

/**
 * The input type of a text field, such as `email` or `date`.
 *
 * @category models
 * @since 0.1.0
 */
export type TextFieldType = typeof TextFieldType.Type

/**
 * An icon button at either end of the field, such as "Clear" or "Show
 * password".
 *
 * - `label`: the button's accessible name.
 * - `onPress`: the message a press sends.
 * - `pressed`: makes it a toggle button with `aria-pressed`, for a state
 *   such as a visible password. The caller owns the value.
 *
 * @category models
 * @since 0.1.0
 */
export interface TextFieldAction<M> {
  readonly icon: IconInput
  readonly label: string
  readonly onPress: M
  readonly pressed?: boolean | undefined
}

/**
 * What a text field takes.
 *
 * - `key`: tells sibling fields apart.
 * - `onBlur`: sent when focus leaves, for validation.
 * - `ariaLabel`: names a field that has no `label`.
 * - `errorText`: replaces `supportingText` while `error` is set.
 * - `maxLength`: also shows a counter, unless `counter` is `false`.
 * - `prefixLabel`, `suffixLabel`: what assistive technology reads for an affix,
 *   such as "euros" for a currency sign.
 * - `counterLabel`, `errorIconLabel`: "Character count" and "Error" by default.
 * - `leading`, `trailing`: a decorative icon, or an icon button. An invalid
 *   field shows the error icon in place of a trailing icon.
 * - `multiline`: a `<textarea>` growing from `rows` to `maxRows`.
 * - `fullWidth`: fills its container instead of 210dp.
 *
 * @category models
 * @since 0.1.0
 */
export interface TextFieldOptions<M> {
  readonly key: string
  readonly value: string
  readonly onUpdate?: ((value: string) => M) | undefined
  readonly onBlur?: M | undefined
  readonly style?: TextFieldStyle | undefined
  readonly label?: string | undefined
  readonly ariaLabel?: string | undefined
  readonly type?: TextFieldType | undefined
  readonly placeholder?: string | undefined
  readonly supportingText?: string | undefined
  readonly error?: boolean | undefined
  readonly errorText?: string | undefined
  readonly disabled?: boolean | undefined
  readonly readOnly?: boolean | undefined
  readonly required?: boolean | undefined
  readonly maxLength?: number | undefined
  readonly counter?: boolean | undefined
  readonly prefix?: string | undefined
  readonly prefixLabel?: string | undefined
  readonly suffix?: string | undefined
  readonly suffixLabel?: string | undefined
  readonly counterLabel?: string | undefined
  readonly errorIconLabel?: string | undefined
  readonly leading?: IconInput | TextFieldAction<M> | undefined
  readonly trailing?: IconInput | TextFieldAction<M> | undefined
  readonly multiline?: boolean | undefined
  readonly rows?: number | undefined
  readonly maxRows?: number | undefined
  readonly fullWidth?: boolean | undefined
  readonly name?: string | undefined
  readonly autocomplete?: string | undefined
  readonly inputMode?: "none" | "text" | "decimal" | "numeric" | "tel" | "search" | "email" | "url" | undefined
  readonly min?: string | undefined
  readonly max?: string | undefined
  readonly step?: string | undefined
  readonly pattern?: string | undefined
}

const alwaysFloats: ReadonlySet<TextFieldType> = new Set(["date", "time", "datetime-local", "month", "week"])

// The icon drawn for the browser's own picker button (see text-field.css).
const pickerIcons: Partial<Record<TextFieldType, string>> = {
  date: "calendar_today",
  "datetime-local": "calendar_today",
  month: "calendar_today",
  week: "calendar_today",
  time: "schedule"
}

const isAction = <M>(input: IconInput | TextFieldAction<M>): input is TextFieldAction<M> =>
  typeof input === "object" && "onPress" in input

/**
 * Grows a `<textarea>` with its text in browsers without
 * `field-sizing: content`, which does it in CSS everywhere else. A visual
 * effect only: it reads the scroll height and writes the height.
 *
 * @category mounts
 * @since 0.1.0
 */
export const AutoGrow = Mount.make("AutoGrow", {}, (node: HTMLTextAreaElement) =>
  Effect.gen(function* () {
    if (typeof CSS !== "undefined" && CSS.supports("field-sizing", "content")) return Component.noop
    const fit = () => {
      node.style.height = "auto"
      node.style.height = `${node.scrollHeight}px`
    }
    fit()
    yield* Stream.fromEventListener(node, "input", { passive: true }).pipe(
      Stream.runForEach(() => Effect.sync(fit)),
      Effect.forkScoped
    )
    return Component.noop
  })
)

const ActionButton = <M>(h: Html.H<M>, action: TextFieldAction<M>, disabled: boolean) => {
  const { icon, label: ariaLabel, onPress, pressed } = action
  return pressed === undefined
    ? IconButton(h, { icon, ariaLabel, disabled, onPress })
    : ToggleIconButton(h, { icon, ariaLabel, disabled, selected: pressed, onToggle: () => onPress })
}

/**
 * A text field. Its root carries the kit `Field`'s `data-focused`,
 * `data-filled`, `data-invalid` and `data-disabled`.
 *
 * @category components
 * @since 0.1.0
 */
export const TextField = <M>(h: Html.H<M>, options: TextFieldOptions<M>) => {
  const style = options.style ?? "filled"
  const type = options.type ?? "text"
  const disabled = options.disabled === true
  const invalid = options.error === true
  const multiline = options.multiline === true
  const hasLabel = options.label !== undefined && options.label !== ""
  const showError = invalid && !disabled
  const errorText = showError ? options.errorText : undefined
  const supporting = errorText === undefined ? options.supportingText : undefined
  const counter = options.maxLength !== undefined && options.counter !== false
  const counterId = h.id("md-text-field-counter", options.key)
  const prefixId = h.id("md-text-field-prefix", options.key)
  const suffixId = h.id("md-text-field-suffix", options.key)
  const describedBy = [
    options.prefix === undefined ? undefined : prefixId,
    options.suffix === undefined ? undefined : suffixId,
    counter ? counterId : undefined
  ]
    .filter((id) => id !== undefined)
    .join(" ")
  const affix = (side: "prefix" | "suffix", text: string, label: string | undefined) =>
    h.span
      .class(`md-text-field__${side}`)
      .attr("id", side === "prefix" ? prefixId : suffixId)
      .children(
        ...(label === undefined
          ? [text]
          : [h.span.attr("aria-hidden", "true").children(text), h.span.class("md-visually-hidden").children(label)])
      )
  const leading = options.leading
  const trailing = options.trailing
  const trailingIsAction = trailing !== undefined && isAction(trailing)
  // Date and time types without a trailing element of their own show the
  // browser's picker button as their trailing icon button.
  const pickerIcon = trailing === undefined ? pickerIcons[type] : undefined
  // A trailing icon gives way to the error icon; a trailing button, or the
  // picker, stays.
  const errorIcon = showError && !trailingIsAction && pickerIcon === undefined
  const hasTrailing = trailing !== undefined || errorIcon || pickerIcon !== undefined
  const onUpdate = options.onUpdate

  const labelText = () => [
    options.label ?? "",
    options.required === true ? h.span.class("md-text-field__required").attr("aria-hidden", "true").children("*") : null
  ]

  return Field(h, {
    key: options.key,
    props: {
      disabled,
      // Left out rather than false, so a field never marked invalid has no verdict.
      invalid: invalid ? true : undefined,
      filled: options.value !== "",
      described: supporting !== undefined
    },
    view: (field) => {
      const floatingLabel = hasLabel
        ? h.span
            .class("md-text-field__floating-label")
            .attr("aria-hidden", "true")
            .children(...labelText())
        : null

      const nativeAttrs = {
        placeholder: options.placeholder,
        maxlength: options.maxLength === undefined ? undefined : String(options.maxLength),
        readonly: options.readOnly === true ? "" : undefined,
        required: options.required === true ? "" : undefined,
        name: options.name,
        autocomplete: options.autocomplete,
        inputmode: options.inputMode,
        "aria-label": hasLabel ? undefined : options.ariaLabel,
        "aria-describedby": describedBy === "" ? undefined : describedBy
      }

      const control = multiline
        ? field
            .control(h.textarea)
            .class("md-text-field__input")
            .attrs({ ...nativeAttrs, rows: String(options.rows ?? 1) })
            .style(options.maxRows === undefined ? {} : { "--_max-rows": String(options.maxRows) })
            .value(options.value)
            .on("input", ({ value }) => onUpdate?.(value))
            .on("blur", () => options.onBlur)
            .onMount(AutoGrow())
        : Input(h, {
            element: field
              .control(h.input)
              .class("md-text-field__input")
              .attrs({
                ...nativeAttrs,
                type,
                min: options.min,
                max: options.max,
                step: options.step,
                pattern: options.pattern
              })
              .on("blur", () => options.onBlur),
            props: { value: options.value, disabled },
            onUpdate: onUpdate === undefined ? undefined : ({ value }) => onUpdate(value)
          })

      const icon = (input: IconInput | TextFieldAction<M>, side: "leading" | "trailing") =>
        h.span
          .class(`md-text-field__${side}`)
          .children(isAction(input) ? ActionButton(h, input, disabled) : Icon(h, input).class("md-text-field__icon"))

      return field
        .root(
          h.div.class(
            "md-text-field",
            `md-text-field--${style}`,
            multiline && "md-text-field--multiline",
            !hasLabel && "md-text-field--no-label",
            leading !== undefined && "md-text-field--with-leading",
            hasTrailing && "md-text-field--with-trailing",
            alwaysFloats.has(type) && "md-text-field--always-float",
            pickerIcon !== undefined && "md-text-field--picker",
            options.fullWidth === true && "md-text-field--full-width"
          )
        )
        .children(
          h.div.class("md-text-field__container").children(
            style === "outlined"
              ? h.span
                  .class("md-text-field__outline")
                  .attr("aria-hidden", "true")
                  .children(
                    h.span.class("md-text-field__outline-start"),
                    hasLabel ? h.span.class("md-text-field__outline-notch").children(floatingLabel) : null,
                    h.span.class("md-text-field__outline-end")
                  )
              : h.span.class("md-text-field__active-indicator").attr("aria-hidden", "true"),
            style === "filled" ? floatingLabel : null,
            hasLabel
              ? field
                  .label(h.label.class("md-text-field__label"))
                  .children(h.span.class("md-text-field__label-text").children(...labelText()))
              : null,
            leading === undefined ? null : icon(leading, "leading"),
            h.div
              .class("md-text-field__body")
              .children(
                options.prefix === undefined ? null : affix("prefix", options.prefix, options.prefixLabel),
                control,
                options.suffix === undefined ? null : affix("suffix", options.suffix, options.suffixLabel)
              ),
            errorIcon
              ? h.span
                  .class("md-text-field__trailing")
                  .attrs({ role: "img", "aria-label": options.errorIconLabel ?? "Error" })
                  .children(
                    Icon(h, "error", { filled: true }).class("md-text-field__icon", "md-text-field__error-icon")
                  )
              : pickerIcon !== undefined
                ? h.span
                    .class("md-text-field__trailing")
                    .attr("aria-hidden", "true")
                    .children(Icon(h, pickerIcon).class("md-text-field__icon", "md-text-field__picker-icon"))
                : trailing === undefined
                  ? null
                  : icon(trailing, "trailing")
          ),
          supporting === undefined && errorText === undefined && !counter
            ? null
            : h.div.class("md-text-field__supporting").children(
                errorText !== undefined
                  ? field.error(h.div.class("md-text-field__supporting-text"))?.children(errorText)
                  : supporting !== undefined
                    ? field.description(h.div.class("md-text-field__supporting-text")).children(supporting)
                    : null,
                counter
                  ? h.span
                      .class("md-text-field__counter")
                      .attr("id", counterId)
                      .children(
                        h.span.class("md-visually-hidden").children(`${options.counterLabel ?? "Character count"}, `),
                        h.span.children(`${options.value.length} / ${options.maxLength}`)
                      )
                  : null
              )
        )
    }
  })
}

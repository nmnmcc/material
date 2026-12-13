/**
 * Checkbox: selects any number of options, on the kit `Checkbox`.
 *
 * @see https://m3.material.io/components/checkbox/specs
 *
 * **Anatomy** A `<button role="checkbox">`, the 40dp state layer around the
 * 18dp container and its mark. With `label`, a `<label>` with the text after
 * the box. The checkmark and the indeterminate bar are one shape of two
 * strokes, which morphs between them.
 *
 * **Behaviour** The caller owns `checked` and `indeterminate` and stores what
 * `onToggle` reports. Inside a group, the group decides what a member shows.
 *
 * **Accessibility** `aria-checked` is `mixed` while indeterminate. Space
 * toggles; Enter does nothing.
 *
 * @example
 * ```ts
 * import { Schema } from "effect"
 * import { UiSchema } from "effect/ui"
 * import { Html } from "effect/ui/html"
 * import { Checkbox } from "@nmnmcc/material/Checkbox"
 *
 * const TermsMessage = UiSchema.TaggedEnum({ ToggledTerms: { checked: Schema.Boolean } })
 *
 * export const Terms = Html.component({
 *   name: "Terms",
 *   model: Schema.Struct({ accepted: Schema.Boolean }),
 *   message: TermsMessage
 * }).make({
 *   init: () => ({ accepted: false }),
 *   update: { ToggledTerms: ($, { checked }) => $.evolve({ accepted: checked }) },
 *   view: (h, model) =>
 *     Checkbox(h, {
 *       label: "I accept the terms",
 *       checked: model.accepted,
 *       onToggle: (checked) => TermsMessage.ToggledTerms({ checked })
 *     })
 * })
 * ```
 *
 * @since 0.1.0
 */
import type { View } from "effect/ui"
import type { Html } from "effect/ui/html"
import { Checkbox as KitCheckbox, CheckboxGroup as KitCheckboxGroup } from "effect/ui/kit"
import { Ripple, TouchTarget } from "../../Ripple.ts"

/**
 * What a checkbox takes.
 *
 * - `key`: tells sibling checkboxes apart.
 * - `error`: the error colors and `aria-invalid`.
 * - `value`: inside a group, makes it a member; `parent` makes it the group's
 *   parent checkbox.
 * - `ariaLabel`: names a checkbox that has no `label`.
 *
 * @category models
 * @since 0.1.0
 */
export interface CheckboxOptions<M> {
  readonly key?: string | undefined
  readonly checked?: boolean | undefined
  readonly indeterminate?: boolean | undefined
  readonly error?: boolean | undefined
  readonly disabled?: boolean | undefined
  readonly required?: boolean | undefined
  readonly name?: string | undefined
  readonly value?: string | undefined
  readonly uncheckedValue?: string | undefined
  readonly parent?: boolean | undefined
  readonly id?: string | undefined
  readonly label?: string | undefined
  readonly ariaLabel?: string | undefined
  readonly onToggle?: ((checked: boolean) => M) | undefined
}

/**
 * A checkbox.
 *
 * @category components
 * @since 0.1.0
 */
export const Checkbox = <M>(h: Html.H<M>, options: CheckboxOptions<M>) => {
  const onToggle = options.onToggle
  return KitCheckbox(h, {
    key: options.key,
    props: {
      checked: options.checked,
      indeterminate: options.indeterminate,
      disabled: options.disabled,
      required: options.required,
      name: options.name,
      value: options.value,
      uncheckedValue: options.uncheckedValue,
      parent: options.parent,
      id: options.id
    },
    onEmit: onToggle === undefined ? undefined : { Toggled: ({ checked }) => onToggle(checked) },
    view: (checkbox) => {
      const control = checkbox.root(
        h.button
          .class("md-checkbox", "md-interactive")
          .attrs({
            "aria-invalid": options.error === true ? "true" : undefined,
            "aria-label": options.ariaLabel
          })
          .children(
            Ripple(h),
            TouchTarget(h),
            checkbox
              .indicator(h.span.class("md-checkbox__container"))
              .children(
                h.span.class("md-checkbox__outline"),
                h.span.class("md-checkbox__background"),
                h.span
                  .class("md-checkbox__icon")
                  .children(
                    h.span
                      .class("md-checkbox__mark")
                      .children(h.span.class("md-checkbox__short"), h.span.class("md-checkbox__long"))
                  )
              )
          )
      )
      return options.label === undefined
        ? control
        : h.label
            .class("md-checkbox-field")
            .attr("data-disabled", checkbox.disabled ? "" : undefined)
            .children(control, h.span.class("md-checkbox-field__label").children(options.label))
    }
  })
}

/**
 * What a checkbox group takes.
 *
 * - `value`: the values of the ticked members. The caller owns it.
 * - `allValues`: every member's value, in order, for a parent checkbox.
 * - `label`: the group's accessible name.
 * - `onUpdate`: the message a member or the parent sends, with the new list.
 * - `children`: the `Checkbox`es, members with a `value` and at most one
 *   with `parent: true`.
 *
 * @category models
 * @since 0.1.0
 */
export interface CheckboxGroupOptions<M, C extends View.Children<M>> {
  readonly key?: string | undefined
  readonly label: string
  readonly value: ReadonlyArray<string>
  readonly allValues?: ReadonlyArray<string> | undefined
  readonly disabled?: boolean | undefined
  readonly name?: string | undefined
  readonly onUpdate?: ((value: ReadonlyArray<string>) => M) | undefined
  readonly children: C
}

/**
 * A group of checkboxes sharing one list of ticked values, stacked in a
 * column, built on the kit `CheckboxGroup`. A parent checkbox ticks all,
 * none, or brings back the last mix.
 *
 * @category components
 * @since 0.1.0
 */
export const CheckboxGroup = <M, C extends View.Children<M>>(h: Html.H<M>, options: CheckboxGroupOptions<M, C>) => {
  const onUpdate = options.onUpdate
  return KitCheckboxGroup(h, {
    key: options.key,
    props: {
      value: options.value,
      allValues: options.allValues,
      disabled: options.disabled,
      name: options.name
    },
    onEmit: onUpdate === undefined ? undefined : { Updated: ({ value }) => onUpdate(value) },
    view: (checkboxGroup) =>
      checkboxGroup.root(h.div.class("md-checkbox-group").attr("aria-label", options.label)).children(options.children)
  })
}

/**
 * SegmentedButton: two to five outlined options in one pill, for single or
 * multiple choice.
 *
 * @see https://m3.material.io/components/segmented-buttons/specs
 *
 * **Anatomy** A `<div role="group">` `.md-segmented-button` of `<button>`
 * segments, each with the ripple, a touch target, the checkmark, an optional
 * icon and an optional label.
 *
 * **Behaviour** Stateless: the caller owns `value` and `onChange` reports the
 * value asked for. The checkmark draws in beside the label or icon, or in place
 * of the icon when a segment has both; the group never changes width.
 *
 * **Accessibility** A single choice is a `radiogroup` of `radio`s, several
 * choices a `group` of `checkbox`es, with `aria-checked`. One tab stop, on the
 * first segment to start with; arrows, Home and End move without selecting,
 * Space and Enter select (effect/ui `ToggleGroup`). An icon-only segment is
 * named by its `ariaLabel`.
 *
 * @example
 * ```ts
 * import { Schema } from "effect"
 * import { UiSchema } from "effect/ui"
 * import { Html } from "effect/ui/html"
 * import { SegmentedButton } from "@nmnmcc/material/SegmentedButton"
 *
 * const CalendarMessage = UiSchema.TaggedEnum({ PickedView: { view: Schema.String } })
 *
 * export const Calendar = Html.component({
 *   name: "Calendar",
 *   model: Schema.Struct({ view: Schema.String }),
 *   message: CalendarMessage
 * }).make({
 *   init: () => ({ view: "day" }),
 *   update: { PickedView: ($, { view }) => $.evolve({ view }) },
 *   view: (h, model) =>
 *     SegmentedButton(h, {
 *       ariaLabel: "View",
 *       required: true,
 *       segments: [
 *         { value: "day", label: "Day" },
 *         { value: "week", label: "Week" }
 *       ],
 *       value: [model.view],
 *       onChange: ([view]) => CalendarMessage.PickedView({ view: view ?? model.view })
 *     })
 * })
 * ```
 *
 * @since 0.1.0
 */
import { Schema } from "effect"
import type { Html } from "effect/ui/html"
import { ToggleGroup } from "effect/ui/kit"
import { Icon, type IconInput } from "../../Icon.ts"
import { Ripple, TouchTarget } from "../../Ripple.ts"

/**
 * The densities: 40, 36, 32 and 28dp tall.
 *
 * @category schemas
 * @since 0.1.0
 */
export const SegmentedButtonDensity = Schema.Literals([0, -1, -2, -3])

/**
 * A density step, from 0 (40dp tall) down to -3 (28dp).
 *
 * @category models
 * @since 0.1.0
 */
export type SegmentedButtonDensity = typeof SegmentedButtonDensity.Type

/**
 * One segment: the `value` it stands for, its `label` and/or `icon`, an
 * `ariaLabel` (required when there is no label), and whether it is
 * `disabled`.
 *
 * @category models
 * @since 0.1.0
 */
export type Segment = {
  readonly value: string
  readonly icon?: IconInput | undefined
  readonly disabled?: boolean | undefined
} & (
  | { readonly label: string; readonly ariaLabel?: string | undefined }
  | { readonly label?: undefined; readonly icon: IconInput; readonly ariaLabel: string }
)

/**
 * What a segmented button takes.
 *
 * - `segments`: two to five, in order.
 * - `value`: the values of the selected segments. The caller owns it.
 * - `multiple`: several segments can be selected; off by default.
 * - `required`: a single-select button keeps its one selected segment, so
 *   pressing it again does nothing.
 * - `ariaLabel`: the group's accessible name.
 * - `density`: `0` by default.
 * - `showCheckmark`: shows the checkmark on selected segments; on by
 *   default.
 * - `disabled`: disables every segment.
 * - `key`: tells two segmented buttons under one parent apart.
 * - `onChange`: the value the user asked for.
 *
 * @category models
 * @since 0.1.0
 */
export interface SegmentedButtonOptions<M> {
  readonly segments: ReadonlyArray<Segment>
  readonly value: ReadonlyArray<string>
  readonly multiple?: boolean | undefined
  readonly required?: boolean | undefined
  readonly ariaLabel: string
  readonly density?: SegmentedButtonDensity | undefined
  readonly showCheckmark?: boolean | undefined
  readonly disabled?: boolean | undefined
  readonly key?: string | undefined
  readonly onChange?: ((value: ReadonlyArray<string>) => M) | undefined
}

const densityClass: { readonly [D in SegmentedButtonDensity]: string | undefined } = {
  [0]: undefined,
  [-1]: "md-segmented-button--density-1",
  [-2]: "md-segmented-button--density-2",
  [-3]: "md-segmented-button--density-3"
}

/**
 * A segmented button.
 *
 * @category components
 * @since 0.1.0
 */
export const SegmentedButton = <M>(h: Html.H<M>, options: SegmentedButtonOptions<M>) => {
  const onChange = options.onChange
  const showCheckmark = options.showCheckmark !== false
  const multiple = options.multiple === true
  return ToggleGroup(h, {
    key: options.key,
    props: {
      value: options.value,
      items: options.segments.map((segment) => ({ value: segment.value, disabled: segment.disabled === true })),
      multiple: options.multiple === true,
      disabled: options.disabled === true
    },
    onEmit: ({ value }) =>
      onChange === undefined || (options.required === true && options.multiple !== true && value.length === 0)
        ? undefined
        : onChange(value),
    view: (toggleGroup) =>
      toggleGroup
        .root(
          h.div.class("md-segmented-button", densityClass[options.density ?? 0]).attr("aria-label", options.ariaLabel)
        )
        // Chained after the part, which would write `role="group"`.
        .attr("role", multiple ? "group" : "radiogroup")
        .children(
          options.segments.map((segment) =>
            toggleGroup
              .item({
                element: h.button
                  .key(segment.value)
                  .class("md-segmented-button__segment", "md-interactive")
                  .attr("aria-label", segment.ariaLabel)
                  .children(
                    Ripple(h),
                    TouchTarget(h),
                    showCheckmark
                      ? h.span
                          .class("md-segmented-button__check")
                          .attr("aria-hidden", "true")
                          .children(Icon(h, "check"))
                      : null,
                    segment.icon === undefined ? null : Icon(h, segment.icon).class("md-segmented-button__icon"),
                    segment.label === undefined
                      ? null
                      : h.span.class("md-segmented-button__label").children(segment.label)
                  ),
                value: segment.value
              })
              .attrs({
                role: multiple ? "checkbox" : "radio",
                "aria-checked": options.value.includes(segment.value) ? "true" : "false",
                "aria-pressed": undefined
              })
          )
        )
  })
}

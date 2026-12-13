/**
 * IconButton: default and toggle icon buttons in four colors, five sizes,
 * three widths and two shapes.
 *
 * @see https://m3.material.io/components/icon-buttons/specs
 *
 * **Anatomy** A `<button>` (`<a>` for `LinkIconButton`) `.md-icon-button`
 * holding the ripple, a 48dp touch target on the two smallest sizes and the
 * icon.
 *
 * **Behaviour** Stateless: the caller owns `selected`; presses arrive as
 * `onPress` or `onToggle`. Pressing morphs the corners; a selected toggle
 * swaps round and square and fills its icon (or shows `selectedIcon`).
 *
 * **Accessibility** `ariaLabel` is the name, the same in both toggle states,
 * with `aria-pressed`. Space and Enter press.
 *
 * @example
 * ```ts
 * import { Schema } from "effect"
 * import { UiSchema } from "effect/ui"
 * import { Html } from "effect/ui/html"
 * import { ToggleIconButton } from "@nmnmcc/material/IconButton"
 *
 * const TrackMessage = UiSchema.TaggedEnum({ ToggledFavorite: { selected: Schema.Boolean } })
 *
 * export const Track = Html.component({
 *   name: "Track",
 *   model: Schema.Struct({ favorite: Schema.Boolean }),
 *   message: TrackMessage
 * }).make({
 *   init: () => ({ favorite: false }),
 *   update: { ToggledFavorite: ($, { selected }) => $.evolve({ favorite: selected }) },
 *   view: (h, model) =>
 *     ToggleIconButton(h, {
 *       icon: "favorite",
 *       ariaLabel: "Favorite",
 *       selected: model.favorite,
 *       onToggle: (selected) => TrackMessage.ToggledFavorite({ selected })
 *     })
 * })
 * ```
 *
 * @since 0.1.0
 */
import { Schema } from "effect"
import type { Html } from "effect/ui/html"
import { Button as KitButton, Toggle } from "effect/ui/kit"
import { Icon, type IconInput } from "../../Icon.ts"
import { Ripple, TouchTarget } from "../../Ripple.ts"

/**
 * The color styles, by emphasis: `standard` has no container.
 *
 * @category schemas
 * @since 0.1.0
 */
export const IconButtonColor = Schema.Literals(["standard", "filled", "tonal", "outlined"])

/**
 * An icon button color style.
 *
 * @category models
 * @since 0.1.0
 */
export type IconButtonColor = typeof IconButtonColor.Type

/**
 * The sizes: 32, 40, 56, 96 and 136dp tall.
 *
 * @category schemas
 * @since 0.1.0
 */
export const IconButtonSize = Schema.Literals(["extraSmall", "small", "medium", "large", "extraLarge"])

/**
 * An icon button size, from 32 to 136dp tall.
 *
 * @category models
 * @since 0.1.0
 */
export type IconButtonSize = typeof IconButtonSize.Type

/**
 * The widths of each size. `default` is as wide as it is tall.
 *
 * @category schemas
 * @since 0.1.0
 */
export const IconButtonWidth = Schema.Literals(["narrow", "default", "wide"])

/**
 * An icon button width relative to its height.
 *
 * @category models
 * @since 0.1.0
 */
export type IconButtonWidth = typeof IconButtonWidth.Type

/**
 * Round icon buttons are pills; square ones have corners that grow with the
 * size.
 *
 * @category schemas
 * @since 0.1.0
 */
export const IconButtonShape = Schema.Literals(["round", "square"])

/**
 * An icon button shape: round or square.
 *
 * @category models
 * @since 0.1.0
 */
export type IconButtonShape = typeof IconButtonShape.Type

/**
 * What every icon button takes.
 *
 * - `icon`: the icon.
 * - `ariaLabel`: the accessible name, required: an icon has no text.
 * - `filled`: fills the icon (the FILL axis) on a button that isn't a toggle.
 * - `disabled`: the button is shown disabled and sends nothing.
 * - `softDisabled`: with `disabled`, the button stays focusable, for a
 *   control that is busy rather than unavailable.
 *
 * @category models
 * @since 0.1.0
 */
export interface IconButtonOptions {
  readonly icon: IconInput
  readonly ariaLabel: string
  readonly color?: IconButtonColor | undefined
  readonly size?: IconButtonSize | undefined
  readonly width?: IconButtonWidth | undefined
  readonly shape?: IconButtonShape | undefined
  readonly filled?: boolean | undefined
  readonly disabled?: boolean | undefined
  readonly softDisabled?: boolean | undefined
}

const sizeClass: { readonly [S in IconButtonSize]: string } = {
  extraSmall: "md-icon-button--xs",
  small: "md-icon-button--s",
  medium: "md-icon-button--m",
  large: "md-icon-button--l",
  extraLarge: "md-icon-button--xl"
}

const classes = (options: IconButtonOptions, toggle: boolean) =>
  [
    "md-icon-button",
    "md-interactive",
    `md-icon-button--${options.color ?? "standard"}`,
    sizeClass[options.size ?? "small"],
    `md-icon-button--${options.width ?? "default"}`,
    `md-icon-button--${options.shape ?? "round"}`,
    toggle && "md-icon-button--toggle"
  ] as const

/** Extra small and small icon buttons are shorter than the 48dp target. */
const needsTouchTarget = (size: IconButtonSize) => size === "extraSmall" || size === "small"

const content = <M>(h: Html.H<M>, options: IconButtonOptions, icon: IconInput, filled: boolean) => [
  Ripple(h),
  needsTouchTarget(options.size ?? "small") ? TouchTarget(h) : null,
  Icon(h, icon, { filled }).class("md-icon-button__icon")
]

/**
 * An icon button.
 *
 * - `onPress`: the message a press sends, by click, Space or Enter.
 * - `type`: `"submit"` or `"reset"` inside a form; `"button"` by default.
 *
 * @category components
 * @since 0.1.0
 */
export const IconButton = <M>(
  h: Html.H<M>,
  options: IconButtonOptions & {
    readonly onPress?: M | undefined
    readonly type?: "button" | "submit" | "reset" | undefined
  }
) =>
  KitButton(h, {
    props: {
      disabled: options.disabled === true,
      focusableWhenDisabled: options.softDisabled === true,
      type: options.type ?? "button"
    },
    onPress: options.onPress
  })
    .class(...classes(options, false))
    .attr("aria-label", options.ariaLabel)
    .children(...content(h, options, options.icon, options.filled === true))

/**
 * An icon button that navigates, drawn as a link: an `<a>` with the look of
 * an icon button. A disabled link has no `href` and is marked disabled.
 *
 * @category components
 * @since 0.1.0
 */
export const LinkIconButton = <M>(h: Html.H<M>, options: IconButtonOptions & { readonly href: string }) =>
  h.a
    .class(...classes(options, false))
    .attrs({
      href: options.disabled === true ? undefined : options.href,
      role: options.disabled === true ? "link" : undefined,
      "aria-disabled": options.disabled === true ? "true" : undefined,
      "aria-label": options.ariaLabel
    })
    .children(...content(h, options, options.icon, options.filled === true))

/**
 * The `<button>` of a toggle icon button without its behaviour, for a group
 * that drives the pressed state itself.
 *
 * @category components
 * @since 0.1.0
 */
export const toggleIconButtonElement = <M>(
  h: Html.H<M>,
  options: Omit<IconButtonOptions, "filled" | "softDisabled"> & {
    readonly selected: boolean
    readonly selectedIcon?: IconInput | undefined
  }
) => {
  const icon = options.selected ? (options.selectedIcon ?? options.icon) : options.icon
  return h.button
    .class(...classes(options, true))
    .attr("aria-label", options.ariaLabel)
    .children(...content(h, options, icon, options.selected))
}

/**
 * A toggle icon button: selected or not, with `aria-pressed`. The caller
 * owns the value as `selected` and stores what `onToggle` reports.
 *
 * Selected, its icon fills (or becomes `selectedIcon`), its colors move up
 * in emphasis and its shape swaps between round and square.
 *
 * @category components
 * @since 0.1.0
 */
export const ToggleIconButton = <M>(
  h: Html.H<M>,
  options: Omit<IconButtonOptions, "filled" | "softDisabled"> & {
    readonly selected: boolean
    readonly selectedIcon?: IconInput | undefined
    readonly onToggle?: ((selected: boolean) => M) | undefined
  }
) => {
  const onToggle = options.onToggle
  return Toggle(h, {
    element: toggleIconButtonElement(h, options),
    props: { pressed: options.selected, disabled: options.disabled === true },
    onToggle: onToggle === undefined ? undefined : ({ pressed }) => onToggle(pressed)
  })
}

/**
 * Button: common and toggle buttons in five colors, five sizes and two shapes.
 *
 * @see https://m3.material.io/components/buttons/specs
 *
 * **Anatomy** A `<button>` (`<a>` for `LinkButton`) `.md-button` holding the
 * ripple, a 48dp touch target on the two smallest sizes, the icon and the
 * label.
 *
 * **Behaviour** Stateless: the caller owns `selected`; presses arrive as
 * `onPress` or `onToggle`. Pressing morphs the corners; a selected toggle
 * swaps round and square and fills its icon.
 *
 * **Accessibility** Named by its label. A toggle reports `aria-pressed`.
 * Space and Enter press.
 *
 * @example
 * ```ts
 * import { Button } from "@nmnmcc/material/Button"
 * import { Schema } from "effect"
 * import { UiSchema } from "effect/ui"
 * import { Html } from "effect/ui/html"
 *
 * const EditorMessage = UiSchema.TaggedEnum({ ClickedSave: {} })
 *
 * export const Editor = Html.component({
 *   name: "Editor",
 *   model: Schema.Struct({ saves: Schema.Number }),
 *   message: EditorMessage
 * }).make({
 *   init: () => ({ saves: 0 }),
 *   update: { ClickedSave: ($) => $.evolve({ saves: $.model.saves + 1 }) },
 *   view: (h) => Button(h, { label: "Save", icon: "save", onPress: EditorMessage.ClickedSave() })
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
 * The color styles, by emphasis.
 *
 * @category schemas
 * @since 0.1.0
 */
export const ButtonColor = Schema.Literals(["filled", "tonal", "elevated", "outlined", "text"])

/**
 * A button color style, from `"filled"` (highest emphasis) to `"text"`.
 *
 * @category models
 * @since 0.1.0
 */
export type ButtonColor = typeof ButtonColor.Type

/**
 * The sizes: 32, 40, 56, 96 and 136dp tall.
 *
 * @category schemas
 * @since 0.1.0
 */
export const ButtonSize = Schema.Literals(["extraSmall", "small", "medium", "large", "extraLarge"])

/**
 * A button size, from `"extraSmall"` (32dp) to `"extraLarge"` (136dp).
 *
 * @category models
 * @since 0.1.0
 */
export type ButtonSize = typeof ButtonSize.Type

/**
 * Round buttons are pills; square ones have corners that grow with the size.
 *
 * @category schemas
 * @since 0.1.0
 */
export const ButtonShape = Schema.Literals(["round", "square"])

/**
 * A button shape: a `"round"` pill or `"square"` corners.
 *
 * @category models
 * @since 0.1.0
 */
export type ButtonShape = typeof ButtonShape.Type

/**
 * What every button takes.
 *
 * - `label`: the visible label, which is also the accessible name.
 * - `icon`: an optional leading icon.
 * - `disabled`: the button is shown disabled and sends nothing.
 * - `softDisabled`: with `disabled`, the button stays focusable, for a
 *   control that is busy rather than unavailable.
 *
 * @category models
 * @since 0.1.0
 */
export interface ButtonOptions {
  readonly label: string
  readonly color?: ButtonColor | undefined
  readonly size?: ButtonSize | undefined
  readonly shape?: ButtonShape | undefined
  readonly icon?: IconInput | undefined
  readonly disabled?: boolean | undefined
  readonly softDisabled?: boolean | undefined
}

const sizeClass: { readonly [S in ButtonSize]: string } = {
  extraSmall: "md-button--xs",
  small: "md-button--s",
  medium: "md-button--m",
  large: "md-button--l",
  extraLarge: "md-button--xl"
}

const classes = (options: ButtonOptions, toggle: boolean) =>
  [
    "md-button",
    "md-interactive",
    `md-button--${options.color ?? "filled"}`,
    sizeClass[options.size ?? "small"],
    `md-button--${options.shape ?? "round"}`,
    toggle && "md-button--toggle"
  ] as const

const content = <M>(h: Html.H<M>, options: ButtonOptions, selected: boolean) => [
  Ripple(h),
  (options.size ?? "small") === "extraSmall" || (options.size ?? "small") === "small" ? TouchTarget(h) : null,
  options.icon === undefined ? null : Icon(h, options.icon, { filled: selected }).class("md-button__icon"),
  h.span.class("md-button__label").children(options.label)
]

/**
 * A common button.
 *
 * - `onPress`: the message a press sends, by click, Space or Enter.
 * - `type`: `"submit"` or `"reset"` inside a form; `"button"` by default.
 *
 * @category components
 * @since 0.1.0
 */
export const Button = <M>(
  h: Html.H<M>,
  options: ButtonOptions & {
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
    .children(...content(h, options, false))

/**
 * A button that navigates, drawn as a link: an `<a>` with the look of a
 * button. A disabled link button has no `href` and is marked disabled.
 *
 * @category components
 * @since 0.1.0
 */
export const LinkButton = <M>(h: Html.H<M>, options: ButtonOptions & { readonly href: string }) =>
  h.a
    .class(...classes(options, false))
    .attrs({
      href: options.disabled === true ? undefined : options.href,
      role: options.disabled === true ? "link" : undefined,
      "aria-disabled": options.disabled === true ? "true" : undefined
    })
    .children(...content(h, options, false))

/**
 * The `<button>` of a toggle button without its behaviour, for a group that
 * drives the pressed state itself.
 *
 * @category components
 * @since 0.1.0
 */
export const toggleButtonElement = <M>(h: Html.H<M>, options: ButtonOptions & { readonly selected: boolean }) =>
  h.button.class(...classes(options, true)).children(...content(h, options, options.selected))

/**
 * A toggle button: pressed or not, with `aria-pressed`. The caller owns the
 * value as `selected` and stores what `onToggle` reports.
 *
 * Selected, its icon fills, its colors move up in emphasis and its shape
 * swaps between round and square. The `text` color has no toggle form.
 *
 * @category components
 * @since 0.1.0
 */
export const ToggleButton = <M>(
  h: Html.H<M>,
  options: ButtonOptions & {
    readonly color?: Exclude<ButtonColor, "text"> | undefined
    readonly selected: boolean
    readonly onToggle?: ((selected: boolean) => M) | undefined
  }
) => {
  const onToggle = options.onToggle
  return Toggle(h, {
    element: toggleButtonElement(h, options),
    props: { pressed: options.selected, disabled: options.disabled === true },
    onToggle: onToggle === undefined ? undefined : ({ pressed }) => onToggle(pressed)
  })
}

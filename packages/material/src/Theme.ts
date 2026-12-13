/**
 * Theme: the color scheme, mode, motion scheme and typeface of a subtree.
 *
 * @see https://m3.material.io/styles/color/roles
 *
 * **Anatomy** A `div.md-theme` that sets the system tokens as custom properties.
 *
 * **Behaviour** A theme is data, `ThemeConfig`, owned by the caller (usually
 * the app's root Model). Themes nest. Without one, the stylesheet applies the
 * baseline scheme and follows the system's dark mode and contrast preference.
 *
 * @example
 * ```ts
 * import { Schema } from "effect"
 * import { UiSchema } from "effect/ui"
 * import { Html } from "effect/ui/html"
 * import { defaultConfig, Theme, ThemeConfig } from "@nmnmcc/material/Theme"
 *
 * const AppMessage = UiSchema.TaggedEnum({ ClickedDarkMode: {} })
 *
 * export const App = Html.component({
 *   name: "App",
 *   model: Schema.Struct({ theme: ThemeConfig }),
 *   message: AppMessage
 * }).make({
 *   init: () => ({ theme: defaultConfig }),
 *   update: { ClickedDarkMode: ($) => $.evolve({ theme: { ...$.model.theme, mode: "dark" } }) },
 *   view: (h, model) =>
 *     Theme(h, model.theme).children(
 *       h.button.attr("type", "button").on("click", AppMessage.ClickedDarkMode()).children("Dark mode")
 *     )
 * })
 * ```
 *
 * @since 0.1.0
 */
import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import type { Html } from "effect/ui/html"
import * as Color from "./Color.ts"

/**
 * Light, dark, or following the system's preference.
 *
 * @category schemas
 * @since 0.1.0
 */
export const Mode = Schema.Literals(["light", "dark", "system"])

/**
 * Whether a theme is light, dark or follows the system.
 *
 * @category models
 * @since 0.1.0
 */
export type Mode = typeof Mode.Type

/**
 * The contrast levels of the baseline schemes.
 *
 * @category schemas
 * @since 0.1.0
 */
export const BaselineContrast = Schema.Literals(["standard", "medium", "high"])

/**
 * A contrast level of the baseline scheme: standard, medium or high.
 *
 * @category models
 * @since 0.1.0
 */
export type BaselineContrast = typeof BaselineContrast.Type

/**
 * Where the colors come from: the official baseline, or a source color.
 *
 * @category schemas
 * @since 0.1.0
 */
export const ColorSource = UiSchema.TaggedEnum({
  Baseline: { contrast: BaselineContrast },
  Dynamic: {
    source: Color.Hex,
    variant: Color.Variant,
    contrast: Schema.Finite,
    specVersion: Color.SpecVersion
  }
})

/**
 * The colors of a theme: the baseline at a contrast level, or a dynamic scheme from a source color.
 *
 * @category models
 * @since 0.1.0
 */
export type ColorSource = typeof ColorSource.Type

/**
 * The motion scheme: `expressive` springs overshoot, `standard` ones barely.
 *
 * @category schemas
 * @since 0.1.0
 */
export const MotionScheme = Schema.Literals(["expressive", "standard"])

/**
 * The motion scheme of a theme, `expressive` or `standard`.
 *
 * @category models
 * @since 0.1.0
 */
export type MotionScheme = typeof MotionScheme.Type

/**
 * Each typeface sets both the brand and the plain face. `roboto` is the
 * default of `md.ref.typeface`; the Google Sans faces are those of
 * m3.material.io.
 *
 * @category schemas
 * @since 0.1.0
 */
export const Typeface = Schema.Literals(["roboto", "googleSansFlex", "googleSans"])

/**
 * The typeface of a theme.
 *
 * @category models
 * @since 0.1.0
 */
export type Typeface = typeof Typeface.Type

const typefaceStack: { readonly [T in Typeface]: string } = {
  roboto: `"Roboto Variable", "Roboto", system-ui, sans-serif`,
  googleSansFlex: `"Google Sans Flex Variable", "Google Sans Flex", "Google Sans Variable", "Google Sans", system-ui, sans-serif`,
  googleSans: `"Google Sans Variable", "Google Sans", system-ui, sans-serif`
}

/**
 * A complete theme.
 *
 * @category schemas
 * @since 0.1.0
 */
export const ThemeConfig = Schema.Struct({
  color: ColorSource,
  mode: Mode,
  motion: MotionScheme,
  typeface: Typeface
})

/**
 * A complete theme: colors, mode, motion scheme and typeface.
 *
 * @category models
 * @since 0.1.0
 */
export type ThemeConfig = typeof ThemeConfig.Type

/**
 * The baseline scheme, following the system's dark mode, with expressive motion.
 *
 * @category utils
 * @since 0.1.0
 */
export const defaultConfig: ThemeConfig = {
  color: ColorSource.Baseline({ contrast: "standard" }),
  mode: "system",
  motion: "expressive",
  typeface: "roboto"
}

const baselineMode = (contrast: BaselineContrast, dark: boolean): Color.BaselineMode => {
  const base = dark ? "dark" : "light"
  switch (contrast) {
    case "standard":
      return base
    case "medium":
      return `${base}MediumContrast`
    case "high":
      return `${base}HighContrast`
  }
}

/**
 * The scheme a color source gives in light or dark mode.
 *
 * @category utils
 * @since 0.1.0
 */
export const scheme = (color: ColorSource, dark: boolean): Color.ColorScheme =>
  ColorSource.match(color, {
    Baseline: ({ contrast }) => Color.baseline(baselineMode(contrast, dark)),
    Dynamic: ({ contrast, source, specVersion, variant }) =>
      Color.fromSource({ source, variant, dark, contrast, specVersion })
  })

/**
 * The inline style that applies a theme. In `system` mode each role is a `light-dark()` pair, so the subtree follows
 * the system's preference without a render.
 *
 * @category utils
 * @since 0.1.0
 */
export const toStyle = (config: ThemeConfig): Html.Style => {
  const typeface = {
    "--md-ref-typeface-brand": typefaceStack[config.typeface],
    "--md-ref-typeface-plain": typefaceStack[config.typeface]
  }
  if (config.mode !== "system") {
    return { colorScheme: config.mode, ...typeface, ...Color.toStyle(scheme(config.color, config.mode === "dark")) }
  }
  const light = scheme(config.color, false)
  const dark = scheme(config.color, true)
  const style: Record<string, string> = { colorScheme: "light dark", ...typeface }
  for (const role of Color.ColorRole.literals) {
    style[Color.cssVariable(role)] =
      light[role] === dark[role] ? light[role] : `light-dark(${light[role]}, ${dark[role]})`
  }
  return style
}

/**
 * The element that applies a theme. It paints the surface and text colors, so
 * place the app or the themed section inside it.
 *
 * The theme is inline style, and `.style(...)` replaces an element's inline
 * style: pass any style of your own as `style`, which is merged.
 *
 * @category components
 * @since 0.1.0
 */
export const Theme = <M>(h: Html.H<M>, config: ThemeConfig, style: Html.Style = {}) =>
  h.div.class("md-theme", `md-motion-${config.motion}`).style({ ...toStyle(config), ...style })

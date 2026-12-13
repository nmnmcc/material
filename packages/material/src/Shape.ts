/**
 * Shape: the corner radius scale.
 *
 * @see https://m3.material.io/styles/shape/corner-radius-scale
 *
 * **Anatomy** `corner` holds `md.sys.shape.corner` in CSS pixels.
 *
 * @example
 * ```ts
 * import { corner, cssVariable } from "@nmnmcc/material/Shape"
 *
 * console.log(corner.medium) // 12
 * console.log(cssVariable("extraSmall")) // "--md-sys-shape-corner-extra-small"
 * ```
 *
 * @since 0.1.0
 */
import { Schema } from "effect"

/**
 * The corner tokens, smallest to largest.
 *
 * @category schemas
 * @since 0.1.0
 */
export const Corner = Schema.Literals([
  "none",
  "extraSmall",
  "small",
  "medium",
  "large",
  "largeIncreased",
  "extraLarge",
  "extraLargeIncreased",
  "extraExtraLarge",
  "full"
])

/**
 * A corner token, from `none` to `full`.
 *
 * @category models
 * @since 0.1.0
 */
export type Corner = typeof Corner.Type

/**
 * Corner radii in CSS pixels. `full` is a pill: half the shorter side.
 *
 * @category tokens
 * @since 0.1.0
 */
export const corner: { readonly [C in Corner]: number | "full" } = {
  none: 0,
  extraSmall: 4,
  small: 8,
  medium: 12,
  large: 16,
  largeIncreased: 20,
  extraLarge: 28,
  extraLargeIncreased: 32,
  extraExtraLarge: 48,
  full: "full"
}

/**
 * The custom property of a corner token, `--md-sys-shape-corner-extra-small`.
 *
 * @category utils
 * @since 0.1.0
 */
export const cssVariable = (token: Corner): `--${string}` =>
  `--md-sys-shape-corner-${token.replace(/[A-Z]/g, (c) => `-${c.toLowerCase()}`)}`

/**
 * Elevation: six levels, each a key and an ambient shadow.
 *
 * @see https://m3.material.io/styles/elevation/tokens
 *
 * **Deviations** The site gives each level in dp but no shadow geometry; the
 * key and ambient shadows are material-web's.
 *
 * @example
 * ```ts
 * import { toBoxShadow } from "@nmnmcc/material/Elevation"
 *
 * // Two shadows: the key shadow at 30% and the ambient one at 15%.
 * console.log(toBoxShadow(1))
 * ```
 *
 * @since 0.1.0
 */
import { Schema } from "effect"

/**
 * The elevation levels.
 *
 * @category schemas
 * @since 0.1.0
 */
export const Level = Schema.Literals([0, 1, 2, 3, 4, 5])

/**
 * An elevation level from 0 (flat) to 5 (highest).
 *
 * @category models
 * @since 0.1.0
 */
export type Level = typeof Level.Type

/**
 * One drop shadow: offsets, blur and spread in CSS pixels and the opacity of
 * the shadow color.
 *
 * @category models
 * @since 0.1.0
 */
export interface Shadow {
  readonly y: number
  readonly blur: number
  readonly spread: number
  readonly opacity: number
}

const key = (y: number, blur: number): Shadow => ({ y, blur, spread: 0, opacity: 0.3 })
const ambient = (y: number, blur: number, spread: number): Shadow => ({ y, blur, spread, opacity: 0.15 })

/**
 * The shadows of each level: a key shadow at 30% and an ambient shadow at
 * 15% of the shadow color.
 *
 * @category tokens
 * @since 0.1.0
 */
export const shadows: { readonly [L in Level]: ReadonlyArray<Shadow> } = {
  0: [],
  1: [key(1, 2), ambient(1, 3, 1)],
  2: [key(1, 2), ambient(2, 6, 2)],
  3: [key(1, 3), ambient(4, 8, 3)],
  4: [key(2, 3), ambient(6, 10, 4)],
  5: [key(4, 4), ambient(8, 12, 6)]
}

/**
 * A level as a CSS `box-shadow`, colored by `--md-sys-color-shadow`.
 *
 * @category utils
 * @since 0.1.0
 */
export const toBoxShadow = (level: Level): string =>
  level === 0
    ? "none"
    : shadows[level]
        .map(
          (s) =>
            `0 ${s.y}px ${s.blur}px ${s.spread}px color-mix(in srgb, var(--md-sys-color-shadow) ${s.opacity * 100}%, transparent)`
        )
        .join(", ")

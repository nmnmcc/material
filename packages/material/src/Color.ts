/**
 * Color: the Material 3 color roles, the official baseline scheme and dynamic
 * schemes generated from a source color.
 *
 * @see https://m3.material.io/styles/color/roles
 *
 * **Anatomy** A scheme is plain data, `ColorScheme`: one `#rrggbb` per role.
 *
 * **Behaviour** `baseline` returns the official static scheme in light or dark
 * at three contrast levels. `fromSource` derives a scheme with the HCT color
 * space of `@material/material-color-utilities`, as the Material Theme Builder
 * does, and caches it.
 *
 * @example
 * ```ts
 * import { baseline, cssVariable, fromSource, toStyle } from "@nmnmcc/material/Color"
 *
 * const brand = fromSource({ source: "#006a6a", variant: "tonalSpot", dark: false, contrast: 0, specVersion: "2025" })
 *
 * console.log(baseline("light").primary) // "#6750a4"
 * console.log(cssVariable("onPrimary")) // "--md-sys-color-on-primary"
 * console.log(toStyle(brand)["--md-sys-color-primary"]) // "#1b6969"
 * ```
 *
 * @since 0.1.0
 */
import {
  argbFromHex,
  DynamicScheme,
  Hct,
  hexFromArgb,
  MaterialDynamicColors,
  SchemeContent,
  SchemeExpressive,
  SchemeFidelity,
  SchemeFruitSalad,
  SchemeMonochrome,
  SchemeNeutral,
  SchemeRainbow,
  SchemeTonalSpot,
  SchemeVibrant
} from "@material/material-color-utilities"
import { Record, Schema, Struct } from "effect"
import type { Html } from "effect/ui/html"
import { kebab } from "./internal/css.ts"
import { roles, schemes } from "./internal/baseline.ts"

/**
 * An opaque sRGB color as `#rrggbb`.
 *
 * @category schemas
 * @since 0.1.0
 */
export const Hex = Schema.String.pipe(Schema.check(Schema.isPattern(/^#[0-9a-fA-F]{6}$/)))

/**
 * A color as a `#rrggbb` string.
 *
 * @category models
 * @since 0.1.0
 */
export type Hex = typeof Hex.Type

/**
 * The color roles, in the order of `md.sys.color`.
 *
 * @category schemas
 * @since 0.1.0
 */
export const ColorRole = Schema.Literals(roles)

/**
 * The name of a color role, such as `primary` or `onSurfaceVariant`.
 *
 * @category models
 * @since 0.1.0
 */
export type ColorRole = typeof ColorRole.Type

/**
 * Every role of a scheme, as `#rrggbb`.
 *
 * @category schemas
 * @since 0.1.0
 */
export const ColorScheme = Schema.Struct(Record.map(schemes.light, () => Hex))

/**
 * A complete scheme: one `#rrggbb` color for every role.
 *
 * @category models
 * @since 0.1.0
 */
export type ColorScheme = typeof ColorScheme.Type

/**
 * The baseline schemes: light and dark at three contrast levels.
 *
 * @category schemas
 * @since 0.1.0
 */
export const BaselineMode = Schema.Literals(Struct.keys(schemes))

/**
 * One of the six baseline schemes, such as `light` or `darkHighContrast`.
 *
 * @category models
 * @since 0.1.0
 */
export type BaselineMode = typeof BaselineMode.Type

/**
 * The official baseline scheme.
 *
 * @category utils
 * @since 0.1.0
 */
export const baseline = (mode: BaselineMode): ColorScheme => schemes[mode]

/**
 * The scheme variants of the dynamic color algorithm.
 *
 * @category schemas
 * @since 0.1.0
 */
export const Variant = Schema.Literals([
  "tonalSpot",
  "neutral",
  "vibrant",
  "expressive",
  "fidelity",
  "content",
  "monochrome",
  "rainbow",
  "fruitSalad"
])

/**
 * A variant of the dynamic color algorithm, such as `tonalSpot` or `vibrant`.
 *
 * @category models
 * @since 0.1.0
 */
export type Variant = typeof Variant.Type

/**
 * The color specification the dynamic schemes follow. `"2021"` is the
 * Material 3 baseline that the Theme Builder exports; `"2025"` is the
 * Material 3 Expressive revision.
 *
 * @category schemas
 * @since 0.1.0
 */
export const SpecVersion = Schema.Literals(["2021", "2025"])

/**
 * The year of the color specification a dynamic scheme follows.
 *
 * @category models
 * @since 0.1.0
 */
export type SpecVersion = typeof SpecVersion.Type

/**
 * Everything a dynamic scheme depends on.
 *
 * - `contrast` runs from `-1` (reduced) through `0` (standard), `0.5`
 *   (medium) to `1` (high).
 *
 * @category schemas
 * @since 0.1.0
 */
export const DynamicSchemeOptions = Schema.Struct({
  source: Hex,
  variant: Variant,
  dark: Schema.Boolean,
  contrast: Schema.Finite.pipe(Schema.check(Schema.isBetween({ minimum: -1, maximum: 1 }))),
  specVersion: SpecVersion
})

/**
 * The source color, variant, mode, contrast and specification of a dynamic scheme.
 *
 * @category models
 * @since 0.1.0
 */
export type DynamicSchemeOptions = typeof DynamicSchemeOptions.Type

const schemeClass = {
  tonalSpot: SchemeTonalSpot,
  neutral: SchemeNeutral,
  vibrant: SchemeVibrant,
  expressive: SchemeExpressive,
  fidelity: SchemeFidelity,
  content: SchemeContent,
  monochrome: SchemeMonochrome,
  rainbow: SchemeRainbow,
  fruitSalad: SchemeFruitSalad
} satisfies Record<Variant, new (source: Hct, dark: boolean, contrast: number, spec?: "2021" | "2025") => DynamicScheme>

const dynamicColors = new MaterialDynamicColors()

// Every role, `inverseOnSurface` included, is a method named after the role.
const toScheme = (scheme: DynamicScheme): ColorScheme =>
  Record.map(schemes.light, (_, role) => hexFromArgb(scheme.getArgb(dynamicColors[role]())))

const cache = new Map<string, ColorScheme>()

/**
 * A scheme generated from a source color. Pure and memoized: the same options
 * always give the same scheme, so a view can call it on every render.
 *
 * @category utils
 * @since 0.1.0
 */
export const fromSource = (options: DynamicSchemeOptions): ColorScheme => {
  const key = `${options.source}|${options.variant}|${options.dark}|${options.contrast}|${options.specVersion}`
  const hit = cache.get(key)
  if (hit !== undefined) return hit
  const Scheme = schemeClass[options.variant]
  const scheme = toScheme(
    new Scheme(Hct.fromInt(argbFromHex(options.source)), options.dark, options.contrast, options.specVersion)
  )
  if (cache.size > 64) cache.clear()
  cache.set(key, scheme)
  return scheme
}

/**
 * The CSS custom property of a role, as the component styles read it:
 * `onPrimaryContainer` is `--md-sys-color-on-primary-container`.
 *
 * @category utils
 * @since 0.1.0
 */
export const cssVariable = (role: ColorRole): `--${string}` => `--md-sys-color-${kebab(role)}`

/**
 * A scheme as inline custom properties, for `.style(...)` on the element
 * whose subtree it themes.
 *
 * @category utils
 * @since 0.1.0
 */
export const toStyle = (scheme: ColorScheme): Html.Style => {
  const style: Record<`--${string}`, string> = {}
  for (const role of roles) style[cssVariable(role)] = scheme[role]
  return style
}

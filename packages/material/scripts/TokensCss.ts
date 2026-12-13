/**
 * `src/styles/tokens.css`, the system tokens, from the typed token modules and
 * the official baseline scheme.
 */
import * as Elevation from "../src/Elevation.ts"
import { kebab } from "../src/internal/css.ts"
import * as Motion from "../src/Motion.ts"
import * as Shape from "../src/Shape.ts"
import * as Typography from "../src/Typography.ts"
import type { Baseline, Colors } from "./Baseline.ts"

const block = (selector: string, declarations: ReadonlyArray<string>) =>
  `${selector} {\n${declarations.map((d) => `  ${d};`).join("\n")}\n}`

const colorPairs = ({ roles }: Baseline, light: Colors, dark: Colors) =>
  roles.map((role) => `--md-sys-color-${kebab(role)}: light-dark(${light[role]}, ${dark[role]})`)

const colors = (baseline: Baseline) => [
  "/* Color: the baseline scheme, following the color scheme and the contrast preference. */",
  block(":root", ["color-scheme: light dark", ...colorPairs(baseline, baseline.schemes.light, baseline.schemes.dark)]),
  `@media (prefers-contrast: more) {\n${block(
    ":root",
    colorPairs(baseline, baseline.schemes.lightHighContrast, baseline.schemes.darkHighContrast)
  ).replace(/^/gm, "  ")}\n}`
]

const typeScale = () => {
  const vars: Array<string> = [
    `--md-ref-typeface-brand: "Roboto Variable", "Roboto", system-ui, sans-serif`,
    `--md-ref-typeface-plain: "Roboto Variable", "Roboto", system-ui, sans-serif`
  ]
  // Declared again on `.md-theme`: a `var()` resolves on the element that
  // declares it, so fonts declared only on `:root` would ignore the typeface
  // a theme sets.
  const fonts: Array<string> = []
  const classes: Array<string> = []
  for (const role of Typography.TypeRole.literals) {
    const s = Typography.scale[role]
    const name = `--md-sys-typescale-${kebab(role)}`
    fonts.push(`${name}-font: var(--md-ref-typeface-${s.font})`)
    vars.push(
      `${name}-weight: ${s.weight}`,
      `${name}-weight-emphasized: ${s.emphasizedWeight}`,
      `${name}-size: ${s.size / 16}rem`,
      `${name}-line-height: ${s.lineHeight / 16}rem`,
      `${name}-tracking: ${s.tracking / 16}rem`
    )
    const declarations = (weight: string) => [
      `font-family: var(${name}-font)`,
      `font-weight: var(${name}-${weight})`,
      `font-size: var(${name}-size)`,
      `line-height: var(${name}-line-height)`,
      `letter-spacing: var(${name}-tracking)`
    ]
    classes.push(block(`.${Typography.className(role)}`, declarations("weight")))
    classes.push(block(`.${Typography.className(role, true)}`, declarations("weight-emphasized")))
  }
  return { vars, fonts, classes }
}

const shape = Shape.Corner.literals.map((token) => {
  const value = Shape.corner[token]
  return `${Shape.cssVariable(token)}: ${value === "full" ? "9999px" : `${value}px`}`
})

const elevation = Elevation.Level.literals.map(
  (level) => `--md-sys-elevation-level${level}: ${Elevation.toBoxShadow(level)}`
)

const state = [
  "--md-sys-state-hover-state-layer-opacity: 0.08",
  "--md-sys-state-focus-state-layer-opacity: 0.1",
  "--md-sys-state-pressed-state-layer-opacity: 0.1",
  "--md-sys-state-dragged-state-layer-opacity: 0.16",
  "--md-sys-state-disabled-container-opacity: 0.1",
  "--md-sys-state-disabled-content-opacity: 0.38"
]

const motion = () => {
  const out: Array<string> = []
  for (const [schemeName, scheme] of [
    ["expressive", Motion.expressive],
    ["standard", Motion.standard]
  ] as const) {
    for (const [token, spring] of Object.entries(scheme)) {
      const { durationMs, easing } = Motion.toCss(spring)
      const name = `--md-sys-motion-spring-${schemeName}-${kebab(token)}`
      out.push(`${name}: ${easing}`, `${name}-duration: ${durationMs}ms`)
    }
  }
  // The active scheme: expressive by default; a Theme picks one with `.md-motion-<scheme>`.
  for (const token of Object.keys(Motion.expressive)) {
    const name = `--md-sys-motion-spring-${kebab(token)}`
    out.push(
      `${name}: var(--md-sys-motion-spring-expressive-${kebab(token)})`,
      `${name}-duration: var(--md-sys-motion-spring-expressive-${kebab(token)}-duration)`
    )
  }
  for (const [token, value] of Object.entries(Motion.easing))
    out.push(`--md-sys-motion-easing-${kebab(token)}: ${value}`)
  for (const [token, value] of Object.entries(Motion.duration)) {
    out.push(`--md-sys-motion-duration-${kebab(token).replace(/(\d)/, "$1")}: ${value}ms`)
  }
  return out
}

// Each scheme redeclares the active springs, so a theme nested in another
// resets them instead of inheriting the outer theme's.
const schemeMotion = (scheme: "expressive" | "standard") =>
  Object.keys(scheme === "expressive" ? Motion.expressive : Motion.standard).flatMap((token) => {
    const name = `--md-sys-motion-spring-${kebab(token)}`
    return [
      `${name}: var(--md-sys-motion-spring-${scheme}-${kebab(token)})`,
      `${name}-duration: var(--md-sys-motion-spring-${scheme}-${kebab(token)}-duration)`
    ]
  })

/** `src/styles/tokens.css`. */
export const source = (baseline: Baseline): string => {
  const type = typeScale()
  return [
    "/* Generated by scripts/cli.ts generate. Do not edit. */",
    ...colors(baseline),
    "",
    block(":root", [...type.vars, ...shape, ...elevation, ...state, ...motion()]),
    "",
    block(":root, .md-theme", type.fonts),
    "",
    block(".md-motion-expressive", schemeMotion("expressive")),
    "",
    block(".md-motion-standard", schemeMotion("standard")),
    "",
    ...type.classes,
    ""
  ].join("\n")
}

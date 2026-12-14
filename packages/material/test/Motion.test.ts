// Every stylesheet moves by the rules of docs/guides/motion.md
// (https://m3.material.io/styles/motion/overview/how-it-works): a property
// that moves (position, size, shape, stroke width) rides a spatial spring, one
// that changes how a thing looks (color, opacity, elevation) an effects
// spring, each named once through `--md-motion-*`, so the same change moves
// alike in every component and reduced motion stops every movement from one
// place (foundation.css). A timing that is not a spring is listed in TIMINGS
// with where it comes from.
import { assert, describe, it } from "@effect/vitest"
import { readdirSync, readFileSync } from "node:fs"

type Role = "spatial" | "effects"

const SPATIAL =
  /^(width|height|(min|max)-(width|height|inline-size|block-size)|inline-size|block-size|top|right|bottom|left|inset(-.+)?|margin(-.+)?|padding(-.+)?|gap|row-gap|column-gap|transform|translate|scale|rotate|border(-.+)?-radius|clip-path|grid-template-(columns|rows)|font-size|font-weight|line-height|letter-spacing|border(-.+)?-width|outline-width|outline-offset|stroke-width)$/
const EFFECTS =
  /^(color|background-color|border(-.+)?-color|outline-color|opacity|box-shadow|font-variation-settings|fill|stroke|filter)$/
// A display or overlay change only keeps an element shown for as long as a spring runs.
const LIFETIME = /^(display|overlay|visibility)$/
// Registered custom properties that a stylesheet transitions, by what they drive.
const CUSTOM: Record<string, Role> = {
  "--_check": "spatial", // the segmented button's checkmark width
  "--_hidden": "spatial", // how far a bar or toolbar has slid away
  "--_notch": "spatial", // how open the text field's notch is
  "--_open": "spatial", // how far the search view has grown out of the bar
  "--_slider-hw-0": "spatial", // the slider handles' widths
  "--_slider-hw-1": "spatial"
}

const roleOf = (property: string): Role | undefined =>
  CUSTOM[property] ?? (SPATIAL.test(property) ? "spatial" : EFFECTS.test(property) ? "effects" : undefined)

/**
 * Timings that are not a spring, as `file › property › timing` after the
 * file's private variables are substituted, each with its source.
 */
const TIMINGS: Record<string, string> = {
  // material-web's state layer and ripple.
  "styles/foundation.css › opacity › 15ms linear": "material-web state layer",
  "styles/foundation.css › background-color › 15ms linear": "material-web state layer",
  "styles/foundation.css › opacity › 375ms linear": "material-web ripple fade",
  "components/TextField/text-field.css › opacity › 15ms linear": "material-web state layer",
  "components/ScrollField/scroll-field.css › opacity › 15ms linear": "material-web state layer",
  // Glyph swaps: the leaving one fades out before the arriving one fades in.
  "components/Chip/chip.css › opacity › var(--md-sys-motion-duration-short1) linear": "material-web chip glyph swap",
  "components/Chip/chip.css › opacity › var(--md-sys-motion-duration-short2) linear var(--md-sys-motion-duration-short1)":
    "material-web chip glyph swap",
  "components/Switch/switch.css › opacity › var(--md-sys-motion-duration-short1) linear": "material-web switch icon",
  "components/Switch/switch.css › opacity › var(--md-sys-motion-duration-short1) linear var(--md-sys-motion-duration-short1)":
    "material-web switch icon",
  "components/Switch/switch.css › background-color › var(--md-sys-motion-duration-short1) linear var(--md-sys-motion-duration-short2)":
    "colors turn late in the travel, as in the spec's video",
  "components/Search/search.css › opacity › var(--md-sys-motion-duration-short3) linear var(--md-sys-motion-duration-short2)":
    "the bar shows through before the view is gone",
  "components/FabMenu/fab-menu.css › opacity › 0s linear var(--_swap-delay)":
    "the icon swaps halfway through the fast spatial spring",
  "components/FabMenu/fab-menu.css › opacity › 1ms linear calc(var(--_stagger) + var(--md-sys-motion-spring-fast-spatial-duration))":
    "holds the popup open through the staggered exits",
  "components/NavigationRail/navigation-rail.css › opacity › var(--_half) linear":
    "Compose's label swap, a fifth of the spatial spring",
  "components/NavigationRail/navigation-rail.css › opacity › calc(var(--_half) * 2) linear var(--_half)":
    "Compose's label swap, a fifth of the spatial spring",
  "components/NavigationRail/navigation-rail.css › background-color › var(--md-sys-motion-spring-default-spatial-duration) var(--md-sys-motion-spring-default-effects)":
    "keeps the popup mounted until the rail has shrunk",
  // Movement that must not overshoot springs on a clamped 0..1 progress, as
  // Compose clamps it with coerceIn; this one is an effects spring in Compose.
  "components/Toolbar/toolbar.css › --_hidden › var(--md-motion-default-effects)":
    "Compose's FloatingToolbarDefaults.exitAlwaysScrollBehavior snaps on default effects",
  "components/Tabs/tabs.css › left › var(--md-sys-motion-duration-long2) var(--md-sys-motion-easing-emphasized)":
    "material-web: the indicator's leading edge arrives first",
  "components/Tabs/tabs.css › right › var(--md-sys-motion-duration-long2) var(--md-sys-motion-easing-emphasized)":
    "material-web: the indicator's leading edge arrives first",
  "components/Tabs/tabs.css › left › var(--md-sys-motion-duration-medium4) var(--md-sys-motion-easing-emphasized)":
    "material-web: the indicator's leading edge arrives first",
  "components/Tabs/tabs.css › right › var(--md-sys-motion-duration-medium4) var(--md-sys-motion-easing-emphasized)":
    "material-web: the indicator's leading edge arrives first",
  "components/Switch/switch.css › inset-inline-start › var(--md-sys-motion-duration-long2) var(--_travel-easing)":
    "keyed to the frames of the spec's video",
  "components/Progress/progress.css › --_progress-value › var(--md-sys-motion-duration-long2) var(--md-sys-motion-easing-linear)":
    "Compose's ProgressAnimationSpec"
}

// ---------- A small CSS reader: declarations with their rule and at-rules ----------

interface Declaration {
  readonly file: string
  readonly line: number
  readonly selector: string
  readonly atRules: ReadonlyArray<string>
  readonly property: string
  readonly value: string
}

const declarations = (file: string, css: string): Array<Declaration> => {
  const text = css.replace(/\/\*[\s\S]*?\*\//g, (comment) => comment.replace(/[^\n]/g, " "))
  const out: Array<Declaration> = []
  const stack: Array<string> = []
  let buffer = ""
  let line = 1
  let start = 1
  const flush = () => {
    const colon = buffer.indexOf(":")
    if (colon > 0 && !buffer.trim().startsWith("@")) {
      out.push({
        file,
        line: start,
        selector: stack.findLast((p) => !p.startsWith("@")) ?? "",
        atRules: stack.filter((p) => p.startsWith("@")),
        property: buffer.slice(0, colon).trim(),
        value: buffer
          .slice(colon + 1)
          .replace(/\s+/g, " ")
          .trim()
      })
    }
    buffer = ""
  }
  for (const char of text) {
    if (buffer.trim() === "") start = line
    if (char === "\n") line++
    if (char === "{") {
      stack.push(buffer.replace(/\s+/g, " ").trim())
      buffer = ""
    } else if (char === "}") {
      flush()
      stack.pop()
    } else if (char === ";") flush()
    else buffer += char
  }
  return out
}

const splitTop = (value: string, separator: "," | " "): Array<string> => {
  const parts: Array<string> = []
  let depth = 0
  let part = ""
  for (const char of value) {
    if (char === "(") depth++
    if (char === ")") depth--
    if (char === separator && depth === 0) {
      if (part.trim()) parts.push(part.trim())
      part = ""
    } else part += char
  }
  if (part.trim()) parts.push(part.trim())
  return parts
}

const reduced = (d: Declaration) => d.atRules.some((a) => /prefers-reduced-motion:\s*reduce/.test(a))

const source = new URL("../src/", import.meta.url)
const sheets = readdirSync(source, { recursive: true, encoding: "utf8" })
  .filter((name) => name.endsWith(".css") && !name.endsWith("tokens.css"))
  .map((name) => declarations(name, readFileSync(new URL(name, source), "utf8")))

// A file's private variables, as declared outside reduced motion. One that
// stands for whole items or a whole timing is read as what it holds, so
// `transition: var(--_stroke-motion)` reads as its items; one inside a timing,
// such as an easing or a delay, stays as written.
const privateVariables = (file: ReadonlyArray<Declaration>) => {
  const vars = new Map<string, string>()
  for (const d of file)
    if (d.property.startsWith("--_") && !reduced(d) && !vars.has(d.property)) vars.set(d.property, d.value)
  return vars
}

const whole = (vars: ReadonlyMap<string, string>, value: string): string => {
  const match = /^var\((--_[\w-]+)(?:,\s*(.+))?\)$/.exec(value.trim())
  if (match === null) return value
  return whole(vars, vars.get(match[1]!) ?? match[2] ?? value)
}

const SPRING = /^var\(--md-motion-(fast|default|slow)-(spatial|effects)\)( .+)?$/
const SPRING_DURATION = /^var\(--md-sys-motion-spring-(fast|default|slow)-(spatial|effects)-duration\)$/

interface Item {
  readonly where: string
  readonly file: string
  readonly property: string
  readonly timing: string
  readonly inReduced: boolean
}

const items: Array<Item> = sheets.flatMap((file) =>
  file
    .filter((d) => d.property === "transition" && !/^(none|0m?s)$/.test(d.value))
    .flatMap((d) =>
      splitTop(d.value, ",")
        .flatMap((item) => splitTop(whole(privateVariables(file), item), ","))
        .map((item) => {
          const [property = "", ...timing] = splitTop(item, " ")
          return {
            where: `${d.file}:${d.line} ${d.selector}`,
            file: d.file,
            property,
            timing: whole(privateVariables(file), timing.join(" ")),
            inReduced: reduced(d)
          }
        })
    )
)

// ---------- Corners that spring ----------

// The classes of the element a selector styles: those of its last compound,
// outside any :is(), :has() or :not().
const subjectClasses = (selector: string): Array<string> =>
  splitTop(selector, ",").flatMap((one) => {
    let depth = 0
    let flat = ""
    for (const char of one) {
      if (char === "(") depth++
      if (depth === 0) flat += char
      if (char === ")") depth--
    }
    const last =
      flat
        .trim()
        .split(/\s*[\s>+~]\s*/)
        .at(-1) ?? ""
    return [...last.matchAll(/\.([\w-]+)/g)].map((match) => match[1]!)
  })

const RADIUS = /^border(-[a-z]+)*-radius$/
// A corner given as the 9999px full token or a percentage: a spatial spring
// from there to a few dp overshoots far below zero and draws a square.
const UNBOUNDED = /md-sys-shape-corner-full|9999px|\d%|vmax|vmin/

/**
 * Declarations that give a springing corner an unbounded value. A fully
 * round corner that changes shape is written as half its element's height,
 * as Compose's 50% corner resolves, so the spring only overshoots by dp.
 */
const unboundedCorners = sheets.flatMap((file) => {
  const springing = new Set(
    file
      .filter(
        (d) =>
          d.property === "transition" &&
          !reduced(d) &&
          splitTop(d.value, ",").some((item) =>
            /^(all|border(-[a-z]+)*-radius)\b/.test(whole(privateVariables(file), item))
          )
      )
      .flatMap((d) => subjectClasses(d.selector))
  )
  const corners = new Set<string>()
  for (const d of file)
    if (RADIUS.test(d.property)) for (const match of d.value.matchAll(/var\((--_[\w-]+)/g)) corners.add(match[1]!)
  for (let grew = true; grew;) {
    grew = false
    for (const d of file)
      if (corners.has(d.property))
        for (const match of d.value.matchAll(/var\((--_[\w-]+)/g))
          if (!corners.has(match[1]!)) grew = corners.add(match[1]!) !== undefined
  }
  return file
    .filter(
      (d) =>
        (RADIUS.test(d.property) || corners.has(d.property)) &&
        UNBOUNDED.test(d.value) &&
        subjectClasses(d.selector).some((name) => springing.has(name))
    )
    .map((d) => `${d.file}:${d.line} ${d.selector} { ${d.property}: ${d.value} }`)
})

describe("motion", () => {
  it("reads every stylesheet's transitions", () => {
    assert.isAbove(sheets.length, 40)
    assert.isAbove(items.length, 250)
  })

  it("moves each property on a spring of its role, or on a listed timing", () => {
    const wrong: Array<string> = []
    for (const item of items) {
      const key = `${item.file} › ${item.property} › ${item.timing}`
      if (key in TIMINGS) continue
      const role = roleOf(item.property)
      const spring = SPRING.exec(item.timing)
      if (LIFETIME.test(item.property) && SPRING_DURATION.test(item.timing.replace(/ allow-discrete$/, ""))) continue
      if (role === undefined) wrong.push(`${item.where}: ${item.property} has no role; add it to CUSTOM`)
      else if (spring === null) wrong.push(`${item.where}: ${key} is not a --md-motion-* spring`)
      else if (spring[2] !== role)
        wrong.push(`${item.where}: ${item.property} is ${role} but rides the ${spring[2]} spring`)
    }
    assert.deepStrictEqual(wrong, [])
  })

  it("springs no corner from an unbounded full radius", () => {
    assert.deepStrictEqual(unboundedCorners, [])
  })

  it("lists only timings that are still used", () => {
    const used = new Set(items.map((item) => `${item.file} › ${item.property} › ${item.timing}`))
    assert.deepStrictEqual(
      Object.keys(TIMINGS).filter((key) => !used.has(key)),
      []
    )
  })

  it("times transitions with the shorthand, so each item names its own spring", () => {
    const longhands = sheets
      .flat()
      .filter((d) => /^transition-(duration|timing-function)$/.test(d.property) && /md-sys-motion-spring/.test(d.value))
      .map((d) => `${d.file}:${d.line} ${d.selector} { ${d.property}: ${d.value} }`)
    assert.deepStrictEqual(longhands, [])
  })

  it("under reduced motion, moves nothing and only fades", () => {
    const moving = items
      .filter((item) => item.inReduced && !/^var\(--md-motion-(fast|default|slow)-effects\)/.test(item.timing))
      .map((item) => `${item.where}: ${item.property} ${item.timing}`)
    assert.deepStrictEqual(moving, [])
  })

  it("stops every listed movement under reduced motion", () => {
    // A listed spatial timing is no spring, so the global rule can't stop it:
    // its stylesheet must, through a variable or on the same selectors.
    const files = new Set(
      Object.keys(TIMINGS)
        .map((key) => key.split(" › "))
        .filter(([, property]) => roleOf(property!) === "spatial" || property === "--_progress-value")
        .map(([file]) => file!)
    )
    const missing = [...files].filter((file) => !sheets.find((s) => s[0]?.file === file)?.some(reduced))
    assert.deepStrictEqual(missing, [])
  })

  it("declares a spring composite for every spring, in every scheme", () => {
    const foundation = sheets.find((s) => s[0]?.file === "styles/foundation.css")!
    for (const speed of ["fast", "default", "slow"]) {
      for (const role of ["spatial", "effects"]) {
        const composite = foundation.find((d) => d.property === `--md-motion-${speed}-${role}`)
        assert.isDefined(composite, `--md-motion-${speed}-${role}`)
        assert.strictEqual(composite.selector, ":root, .md-motion-expressive, .md-motion-standard")
        assert.strictEqual(
          composite.value,
          `var(--md-sys-motion-spring-${speed}-${role}-duration) var(--md-sys-motion-spring-${speed}-${role})`
        )
      }
    }
  })

  it("settles both schemes' spatial springs at once under reduced motion", () => {
    const foundation = sheets.find((s) => s[0]?.file === "styles/foundation.css")!
    const zeroed = foundation
      .filter((d) => reduced(d) && d.selector === ":root" && d.value === "0ms")
      .map((d) => d.property)
    for (const scheme of ["expressive", "standard"]) {
      for (const speed of ["fast", "default", "slow"]) {
        assert.include(zeroed, `--md-sys-motion-spring-${scheme}-${speed}-spatial-duration`)
      }
    }
  })
})

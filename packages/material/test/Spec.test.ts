// The foundations equal the pinned spec (spec/): its version, color schemes,
// type scale, corner radii, state layers and motion springs.
import { assert, describe, it } from "@effect/vitest"
import { Record, Schema } from "effect"
import { readFileSync } from "node:fs"
import * as Color from "../src/Color.ts"
import { specVersion } from "../src/index.ts"
import * as Motion from "../src/Motion.ts"
import * as Shape from "../src/Shape.ts"
import * as Typography from "../src/Typography.ts"

const read = <S extends Schema.ConstraintDecoder<unknown>>(path: string, schema: S) =>
  Schema.decodeSync(Schema.fromJsonString(schema))(readFileSync(new URL(`../spec/${path}`, import.meta.url), "utf8"))

const Version = Schema.Struct({ content: Schema.String })
const Tokens = Schema.Struct({ tokens: Schema.Record(Schema.String, Schema.Record(Schema.String, Schema.Unknown)) })
const tokens = (set: string) => read(`tokens/${set}.json`, Tokens).tokens

const value = <S extends Schema.ConstraintDecoder<unknown>>(set: string, token: string, schema: S) =>
  Schema.decodeUnknownSync(schema)(tokens(set)[token]?.["value"])

const kebab = (name: string) => name.replaceAll(/[A-Z]/g, (letter) => `-${letter.toLowerCase()}`)

describe("the pinned spec", () => {
  it("is the version the library declares", () => {
    assert.strictEqual(specVersion, read("version.json", Version).content)
  })

  it("gives the baseline color schemes", () => {
    const official = tokens("md.sys.color")
    const modes = [
      ["light", ["value"]],
      ["dark", ["dark", "value"]],
      ["lightMediumContrast", ["mediumContrast", "value"]],
      ["lightHighContrast", ["highContrast", "value"]],
      ["darkMediumContrast", ["darkMediumContrast", "dark", "value"]],
      ["darkHighContrast", ["darkHighContrast", "dark", "value"]]
    ] as const
    for (const [mode, keys] of modes) {
      for (const [role, actual] of Record.toEntries(Color.baseline(mode))) {
        const token = official[`md.sys.color.${kebab(role)}`]
        const expected = keys.map((key) => token?.[key]).find((found) => found !== undefined)
        assert.strictEqual(actual, expected, `${mode} ${role}`)
      }
    }
  })

  it("gives the type scale", () => {
    const Size = Schema.Struct({ fontSize: Schema.Struct({ value: Schema.Finite }) })
    const Height = Schema.Struct({ lineHeight: Schema.Struct({ value: Schema.Finite }) })
    const Tracking = Schema.Struct({ fontTracking: Schema.Struct({ value: Schema.optional(Schema.Finite) }) })
    const Weight = Schema.Struct({ fontWeight: Schema.Finite })
    for (const role of Typography.TypeRole.literals) {
      const style = Typography.scale[role]
      const set = (token: string) => `md.sys.typescale.${kebab(role)}.${token}`
      const emphasized = `md.sys.typescale.emphasized.${kebab(role)}.weight`
      assert.deepStrictEqual(
        [style.size, style.lineHeight, style.tracking, style.weight, style.emphasizedWeight],
        [
          value("md.sys.typescale", set("size"), Size).fontSize.value,
          value("md.sys.typescale", set("line-height"), Height).lineHeight.value,
          value("md.sys.typescale", set("tracking"), Tracking).fontTracking.value ?? 0,
          value("md.sys.typescale", set("weight"), Weight).fontWeight,
          value("md.sys.typescale.emphasized", emphasized, Weight).fontWeight
        ],
        role
      )
    }
  })

  it("gives the corner radii", () => {
    const Corner = Schema.Struct({
      shape: Schema.Struct({ defaultSize: Schema.Struct({ value: Schema.optional(Schema.Finite) }) })
    })
    for (const token of Shape.Corner.literals) {
      const radius = Shape.corner[token]
      if (radius === "full") continue
      const official = value("md.sys.shape", `md.sys.shape.corner.${kebab(token)}`, Corner)
      assert.strictEqual(radius, official.shape.defaultSize.value ?? 0, token)
    }
  })

  it("gives the state layer opacities", () => {
    const Opacity = Schema.Struct({ opacity: Schema.Finite })
    const css = readFileSync(new URL("../src/styles/tokens.css", import.meta.url), "utf8")
    for (const state of ["hover", "focus", "pressed", "dragged"]) {
      const official = value("md.sys.state", `md.sys.state.${state}.state-layer-opacity`, Opacity)
      assert.include(css, `--md-sys-state-${state}-state-layer-opacity: ${official.opacity};`)
    }
  })

  it("gives the motion springs", () => {
    const Numeric = Schema.Struct({ numeric: Schema.Finite })
    const motion = tokens("md.sys.motion")
    for (const [scheme, key] of [
      ["expressive", "value"],
      ["standard", "standardScheme"]
    ] as const) {
      for (const [name, spring] of Record.toEntries(scheme === "expressive" ? Motion.expressive : Motion.standard)) {
        const [speed, kind] = kebab(name).split("-")
        const official = (property: string) => {
          const token = motion[`md.sys.motion.spring.${speed}.${kind}.${property}`]
          return Schema.decodeUnknownSync(Numeric)(token?.[key] ?? token?.["value"]).numeric
        }
        assert.deepStrictEqual(
          [spring.stiffness, spring.dampingRatio],
          [official("stiffness"), official("damping")],
          `${scheme} ${name}`
        )
      }
    }
  })
})

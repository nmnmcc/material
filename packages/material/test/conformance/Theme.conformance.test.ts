// The theme's typeface reaches every type role: the typescale font tokens are
// custom properties, which resolve where they are declared.
import { assert, layer } from "@effect/vitest"
import { Effect } from "effect"
import { Gallery } from "./Gallery.ts"

layer(Gallery.layer, { timeout: 60_000 })("Theme conformance", (it) => {
  it.effect("each typeface applies to component type, not only inherited text", () =>
    Effect.gen(function* () {
      const g = yield* Gallery
      yield* g.open("buttons")
      for (const [name, family] of [
        ["Roboto", "Roboto Variable"],
        ["Google Sans", "Google Sans Variable"],
        ["Google Sans Flex", "Google Sans Flex Variable"]
      ] as const) {
        yield* Effect.promise(() => g.page.getByRole("button", { name, exact: true }).click())
        // A label drawn from a typescale token, and one from a typescale class.
        for (const selector of [".md-button__label", "h1.md-typescale-headline-large, main h1"]) {
          const style = yield* g.style(selector, ["font-family"])
          assert.include(style["font-family"].split(",")[0], family, `${selector} with ${name}`)
        }
        yield* Effect.promise(() =>
          g.page.evaluate((face) => document.fonts.load(`500 14px "${face}"`).then(() => undefined), family)
        )
        const loaded = yield* Effect.promise(() =>
          g.page.evaluate((face) => document.fonts.check(`500 14px "${face}"`), family)
        )
        assert.isTrue(loaded, `${family} loads`)
      }
    })
  )
})

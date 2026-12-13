// Checkbox: sizes, colors and the mark against
// https://m3.material.io/components/checkbox/specs and the md.comp.checkbox tokens.
import { assert, layer } from "@effect/vitest"
import { Effect } from "effect"
import { Gallery, hex, px } from "./Gallery.ts"

const at = (demo: string) => `[data-demo="${demo}"] .md-checkbox`

// Waits for the attribute the next render writes.
const waitAttr = (g: Gallery["Service"], selector: string, name: string, value: string) =>
  Effect.promise(() =>
    g.page.waitForFunction(
      ([target, attribute, expected]) => document.querySelector(target)?.getAttribute(attribute) === expected,
      [selector, name, value] as const,
      { timeout: 2000 }
    )
  )

layer(Gallery.layer)("Checkbox conformance", (it) => {
  it.effect("a 40dp state layer in a 48dp target around an 18dp container", () =>
    Effect.gen(function* () {
      const g = yield* Gallery
      yield* g.open("checkbox")
      const root = yield* g.box(at("enabled-unchecked"))
      assert.strictEqual(root.width, 40)
      assert.strictEqual(root.height, 40)
      const margin = yield* g.style(at("enabled-unchecked"), ["margin-top", "margin-left", "border-top-left-radius"])
      assert.strictEqual(px(margin["margin-top"]) * 2 + root.height, 48, "48dp footprint")
      assert.strictEqual(px(margin["margin-left"]) * 2 + root.width, 48)
      const target = yield* g.box(`${at("enabled-unchecked")} > .md-touch-target`)
      assert.strictEqual(target.width, 48)
      assert.strictEqual(target.height, 48)
      const container = yield* g.box(`${at("enabled-unchecked")} .md-checkbox__container`)
      assert.strictEqual(container.width, 18)
      assert.strictEqual(container.height, 18)
      assert.strictEqual(container.x - root.x, 11, "container inset 11dp in the state layer")
      assert.strictEqual(container.y - root.y, 11)
      const outline = yield* g.style(`${at("enabled-unchecked")} .md-checkbox__outline`, [
        "border-top-width",
        "border-top-color",
        "border-top-left-radius"
      ])
      assert.strictEqual(px(outline["border-top-width"]), 2)
      assert.strictEqual(px(outline["border-top-left-radius"]), 2)
      assert.strictEqual(hex(outline["border-top-color"]), "#49454f", "unselected outline on-surface-variant")
    })
  )

  it.effect("selected and error colors match the light baseline", () =>
    Effect.gen(function* () {
      const g = yield* Gallery
      yield* g.open("checkbox")
      const fill = (demo: string) => g.style(`${at(demo)} .md-checkbox__background`, ["background-color", "opacity"])
      const mark = (demo: string) => g.style(`${at(demo)} .md-checkbox__long`, ["background-color"])
      assert.strictEqual(hex((yield* fill("enabled-checked"))["background-color"]), "#6750a4")
      assert.strictEqual((yield* fill("enabled-checked")).opacity, "1")
      assert.strictEqual((yield* fill("enabled-unchecked")).opacity, "0")
      assert.strictEqual(hex((yield* mark("enabled-checked"))["background-color"]), "#ffffff")
      assert.strictEqual(hex((yield* fill("enabled-indeterminate"))["background-color"]), "#6750a4")
      assert.strictEqual(hex((yield* fill("error-checked"))["background-color"]), "#b3261e")
      const errorOutline = yield* g.style(`${at("error-unchecked")} .md-checkbox__outline`, ["border-top-color"])
      assert.strictEqual(hex(errorOutline["border-top-color"]), "#b3261e")
      assert.strictEqual(hex((yield* fill("disabled-checked"))["background-color"]), "#1d1b2061")
      assert.strictEqual(hex((yield* mark("disabled-checked"))["background-color"]), "#fef7ff", "disabled mark surface")
      const disabledOutline = yield* g.style(`${at("disabled-unchecked")} .md-checkbox__outline`, ["border-top-color"])
      assert.strictEqual(hex(disabledOutline["border-top-color"]), "#1d1b2061")
    })
  )

  it.effect("the checkmark and the bar are the icon glyphs", () =>
    Effect.gen(function* () {
      const g = yield* Gallery
      yield* g.open("checkbox")
      const bounds = (demo: string) =>
        Effect.promise(() =>
          g.page
            .locator(at(demo))
            .first()
            .evaluate((el) => {
              const box = el.querySelector(".md-checkbox__container")!.getBoundingClientRect()
              const rects = [...el.querySelectorAll(".md-checkbox__short, .md-checkbox__long")]
                .map((s) => s.getBoundingClientRect())
                .filter((r) => r.width > 0.5 && r.height > 0.5)
              const fromLeft = (n: number) => Math.round((n - box.left) * 10) / 10
              const fromTop = (n: number) => Math.round((n - box.top) * 10) / 10
              return {
                left: fromLeft(Math.min(...rects.map((x) => x.left))),
                top: fromTop(Math.min(...rects.map((x) => x.top))),
                right: fromLeft(Math.max(...rects.map((x) => x.right))),
                bottom: fromTop(Math.max(...rects.map((x) => x.bottom)))
              }
            })
        )
      // check_small: 12 × 9.4 at (3, 4) of the container.
      assert.deepStrictEqual(yield* bounds("enabled-checked"), { left: 3, top: 4, right: 15, bottom: 13.4 })
      // check_indeterminate_small: 12 × 2 at (3, 8).
      assert.deepStrictEqual(yield* bounds("enabled-indeterminate"), { left: 3, top: 8, right: 15, bottom: 10 })
    })
  )

  it.effect("the settled bar and checkmark are clean shapes at 2x: no notch, no seam", () =>
    Effect.gen(function* () {
      const g = yield* Gallery
      yield* g.open("checkbox")
      const url = g.page.url()
      const retina = yield* Effect.acquireRelease(
        Effect.promise(() =>
          g.page
            .context()
            .browser()!
            .newPage({ viewport: { width: 1440, height: 1000 }, deviceScaleFactor: 2, reducedMotion: "reduce" })
        ),
        (opened) => Effect.promise(() => opened.close())
      )
      yield* Effect.promise(() => retina.goto(url, { waitUntil: "networkidle" }))
      // Each pixel of the container, at 2x, classified: the mark's colour (1),
      // the container's (0), or anything in between (2).
      const pixels = (demo: string) =>
        Effect.promise(async () => {
          const shot = await retina.locator(`[data-demo="${demo}"] .md-checkbox__container`).first().screenshot()
          return retina.evaluate(async (data) => {
            const image = new Image()
            image.src = `data:image/png;base64,${data}`
            await image.decode()
            const canvas = new OffscreenCanvas(image.width, image.height)
            const context = canvas.getContext("2d")!
            context.drawImage(image, 0, 0)
            const { data: rgba, height, width } = context.getImageData(0, 0, image.width, image.height)
            const pixel = (x: number, y: number) => [0, 1, 2].map((c) => rgba[(y * width + x) * 4 + c]!)
            const container = pixel(Math.floor(width / 2), 4)
            const mark = [255, 255, 255]
            const near = (x: number, y: number, color: Array<number>) =>
              pixel(x, y).every((v, i) => Math.abs(v - color[i]!) <= 3)
            return Array.from({ length: height }, (_, y) =>
              Array.from({ length: width }, (_column, x) => (near(x, y, mark) ? 1 : near(x, y, container) ? 0 : 2))
            )
          }, shot.toString("base64"))
        })
      const bar = yield* pixels("enabled-indeterminate")
      // The bar is x 3..15, y 8..10 of the 18dp box: 6..30 × 16..20 at 2x.
      // Inside the rounded corners, every other pixel is the container.
      for (let y = 4; y < 32; y++) {
        for (let x = 4; x < 32; x++) {
          const inside = x >= 6 && x < 30 && y >= 16 && y < 20
          assert.strictEqual(bar[y]![x]!, inside ? 1 : 0, `bar pixel (${x}, ${y})`)
        }
      }
      // The checkmark: nothing outside its 12 × 9.4 bounds (give or take the
      // half pixel its diagonal edges antialias), solid where the strokes meet.
      const check = yield* pixels("enabled-checked")
      for (let y = 4; y < 32; y++) {
        for (let x = 4; x < 32; x++) {
          const outside = x < 5 || x >= 31 || y < 7 || y >= 28
          if (outside) assert.strictEqual(check[y]![x]!, 0, `check pixel (${x}, ${y})`)
        }
      }
      // The vertex (7, 13.4): the pixels just inside the corner are solid.
      assert.strictEqual(check[24]![14]!, 1, "vertex")
      assert.strictEqual(check[23]![13]!, 1, "short stroke near the vertex")
      assert.strictEqual(check[23]![15]!, 1, "long stroke near the vertex")
    }).pipe(Effect.scoped)
  )

  it.effect("click, Space and the label toggle; Enter doesn't", () =>
    Effect.gen(function* () {
      const g = yield* Gallery
      yield* g.open("checkbox")
      yield* Effect.promise(() => g.page.getByRole("checkbox", { name: "Normal unchecked" }).click())
      yield* waitAttr(g, at("enabled-unchecked"), "aria-checked", "true")
      const sms = g.page.getByRole("checkbox", { name: "Text me updates" })
      assert.strictEqual(yield* Effect.promise(() => sms.getAttribute("aria-checked")), "false")
      yield* Effect.promise(() => g.page.getByText("Text me updates").click())
      yield* waitAttr(g, at("label-sms"), "aria-checked", "true")
      yield* Effect.promise(() => sms.focus())
      yield* Effect.promise(() => g.page.keyboard.press("Enter"))
      yield* Effect.promise(() => g.page.waitForTimeout(100))
      assert.strictEqual(yield* Effect.promise(() => sms.getAttribute("aria-checked")), "true")
      yield* Effect.promise(() => g.page.keyboard.press("Space"))
      yield* waitAttr(g, at("label-sms"), "aria-checked", "false")
      const error = g.page.getByRole("checkbox", { name: "Error unchecked", exact: true })
      assert.strictEqual(yield* Effect.promise(() => error.getAttribute("aria-invalid")), "true")
    })
  )

  it.effect("a parent checkbox cycles its group", () =>
    Effect.gen(function* () {
      const g = yield* Gallery
      yield* g.open("checkbox")
      const parent = g.page.getByRole("checkbox", { name: "All toppings" })
      const sel = `[data-demo="group"] .md-checkbox[data-parent]`
      yield* waitAttr(g, sel, "aria-checked", "mixed")
      yield* Effect.promise(() => parent.click())
      yield* waitAttr(g, sel, "aria-checked", "true")
      assert.strictEqual(
        yield* Effect.promise(() => g.page.getByRole("checkbox", { name: "Olives" }).getAttribute("aria-checked")),
        "true"
      )
      yield* Effect.promise(() => parent.click())
      yield* waitAttr(g, sel, "aria-checked", "false")
      yield* Effect.promise(() => parent.click())
      yield* waitAttr(g, sel, "aria-checked", "mixed")
    })
  )
})

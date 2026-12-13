// Side sheets: sizes, spacing, colour roles and motion.
// https://m3.material.io/components/side-sheets/specs and md.comp.sheet.side tokens.
import { assert, layer } from "@effect/vitest"
import { Effect } from "effect"
import { Gallery, type GalleryPage, hex, px } from "./Gallery.ts"

const modal = ".md-side-sheet--modal:not([data-ending-style])"
const standard = ".md-side-sheet--standard"

const fresh = Effect.fnUntraced(function* (colorScheme: "light" | "dark" = "light") {
  const g = yield* Gallery
  yield* g.open("sheets", { colorScheme })
  yield* Effect.promise(async () => {
    await g.page.reload()
    await g.page.waitForLoadState("networkidle")
    await g.page.evaluate(() => document.fonts.ready.then(() => undefined))
    await g.page.waitForTimeout(300)
  })
  return g
})

/** Opens the sheets page afresh, presses a trigger and waits for the sheet to settle. */
const openSheet = Effect.fnUntraced(function* (which: string, colorScheme: "light" | "dark" = "light") {
  const g = yield* fresh(colorScheme)
  yield* Effect.promise(async () => {
    await g.page.locator(`[data-demo="open-${which}"]`).click()
    await g.page.locator(`${modal}:not([data-starting-style])`).first().waitFor()
    await g.page.waitForTimeout(400)
  })
  return g
})

const log = (g: GalleryPage) => Effect.promise(() => g.page.locator(`[data-demo="log"]`).textContent())

layer(Gallery.layer)("SideSheet conformance", (it) => {
  it.effect("a modal sheet: 256dp on the end edge, surface container low, level 1, 16dp inner corners", () =>
    Effect.gen(function* () {
      const g = yield* openSheet("sideModal")
      const box = yield* g.box(modal)
      assert.deepStrictEqual([box.x, box.y, box.width, box.height], [1440 - 256, 0, 256, 1000])
      const s = yield* g.style(modal, [
        "background-color",
        "border-top-left-radius",
        "border-bottom-left-radius",
        "border-top-right-radius",
        "box-shadow"
      ])
      assert.strictEqual(hex(s["background-color"]), "#f7f2fa")
      assert.strictEqual(px(s["border-top-left-radius"]), 16)
      assert.strictEqual(px(s["border-bottom-left-radius"]), 16)
      assert.strictEqual(px(s["border-top-right-radius"]), 0, "square against the window edge")
      assert.notStrictEqual(s["box-shadow"], "none")
      const scrim = yield* g.style(".md-side-sheet__scrim", ["background-color"])
      assert.strictEqual(hex(scrim["background-color"]), "#00000052")
    })
  )

  it.effect("the header: 76dp, headline 24dp in, close button 12dp from the end", () =>
    Effect.gen(function* () {
      const g = yield* openSheet("sideModal")
      const box = yield* g.box(modal)
      const header = yield* g.box(`${modal} .md-side-sheet__header`)
      assert.strictEqual(header.height, 76)
      const headline = yield* g.box(`${modal} .md-side-sheet__headline`)
      assert.strictEqual(headline.x - box.x, 24)
      const h = yield* g.style(`${modal} .md-side-sheet__headline`, [
        "font-size",
        "line-height",
        "color",
        "padding-top"
      ])
      assert.strictEqual(px(h["font-size"]), 22, "title large")
      assert.strictEqual(px(h["line-height"]), 28)
      assert.strictEqual(hex(h.color), "#49454f", "on surface variant")
      assert.strictEqual(headline.y + px(h["padding-top"]) - box.y, 24, "text 24dp from the top")
      const close = yield* g.box(`${modal} .md-side-sheet__close`)
      assert.deepStrictEqual([close.width, close.height], [40, 40])
      assert.strictEqual(box.x + box.width - (close.x + close.width), 16, "12dp padding + 4dp of the 48dp target")
      assert.strictEqual(close.y - box.y, 16)
      const icon = yield* g.box(`${modal} .md-side-sheet__close .md-icon`)
      assert.strictEqual(icon.width, 24)
    })
  )

  it.effect("the actions sit under a divider, start-aligned, with 24dp side and 16dp vertical padding", () =>
    Effect.gen(function* () {
      const g = yield* openSheet("sideModal")
      const box = yield* g.box(modal)
      const actions = yield* g.box(`${modal} .md-side-sheet__actions`)
      const s = yield* g.style(`${modal} .md-side-sheet__actions`, [
        "border-top-width",
        "border-top-color",
        "column-gap"
      ])
      assert.strictEqual(px(s["border-top-width"]), 1)
      assert.strictEqual(hex(s["border-top-color"]), "#cac4d0")
      assert.strictEqual(px(s["column-gap"]), 8)
      assert.strictEqual(actions.width, box.width, "full-width divider")
      const first = yield* g.box(`${modal} .md-side-sheet__actions .md-button`)
      assert.strictEqual(first.x - box.x, 24)
      assert.strictEqual(first.y - actions.y, 17, "1dp divider + 16dp")
      assert.strictEqual(box.y + box.height - (first.y + first.height), 24)
      const content = yield* g.style(`${modal} .md-side-sheet__content`, ["padding-left", "padding-right"])
      assert.strictEqual(px(content["padding-left"]), 24)
      assert.strictEqual(px(content["padding-right"]), 24)
    })
  )

  it.effect("on the start edge with a back button: headline at 52dp, back button narrow", () =>
    Effect.gen(function* () {
      const g = yield* openSheet("sideStart")
      const box = yield* g.box(modal)
      assert.strictEqual(box.x, 0)
      const s = yield* g.style(modal, ["border-top-right-radius", "border-top-left-radius"])
      assert.strictEqual(px(s["border-top-right-radius"]), 16)
      assert.strictEqual(px(s["border-top-left-radius"]), 0)
      const back = yield* g.box(`${modal} .md-side-sheet__back`)
      assert.deepStrictEqual([back.x, back.y, back.width, back.height], [12, 16, 32, 40])
      const headline = yield* g.box(`${modal} .md-side-sheet__headline`)
      assert.strictEqual(headline.x, 52)
      yield* Effect.promise(() => g.page.locator(`${modal} .md-side-sheet__back`).click())
      assert.strictEqual(yield* log(g), "Back pressed")
    })
  )

  it.effect("a detached sheet floats 16dp from the edges with every corner rounded", () =>
    Effect.gen(function* () {
      const g = yield* openSheet("sideDetached")
      const box = yield* g.box(modal)
      assert.deepStrictEqual([box.x, box.y, box.width, box.height], [1440 - 16 - 256, 16, 256, 1000 - 32])
      const s = yield* g.style(modal, ["border-top-right-radius", "border-bottom-left-radius"])
      assert.strictEqual(px(s["border-top-right-radius"]), 16)
      assert.strictEqual(px(s["border-bottom-left-radius"]), 16)
    })
  )

  it.effect("the close button and Escape ask to close; focus goes back", () =>
    Effect.gen(function* () {
      const g = yield* openSheet("sideModal")
      yield* Effect.promise(async () => {
        await g.page.locator(`${modal} .md-side-sheet__close`).click()
        await g.page.locator(".md-side-sheet--modal").waitFor({ state: "detached" })
      })
      assert.strictEqual(yield* log(g), "Closed on request: close-press")
      yield* Effect.promise(async () => {
        // From the keyboard: WebKit doesn't focus a button on click.
        await g.page.locator(`[data-demo="open-sideModal"]`).focus()
        await g.page.keyboard.press("Enter")
        await g.page.locator(`${modal}:not([data-starting-style])`).waitFor()
        await g.page.keyboard.press("Escape")
        await g.page.locator(".md-side-sheet--modal").waitFor({ state: "detached" })
      })
      assert.strictEqual(yield* log(g), "Closed on request: escape-key")
      const focused = yield* Effect.promise(() =>
        g.page.evaluate(() => document.activeElement?.getAttribute("data-demo") ?? null)
      )
      assert.strictEqual(focused, "open-sideModal")
    })
  )

  it.effect("a swipe toward the edge asks to close", () =>
    Effect.gen(function* () {
      const g = yield* openSheet("sideModal")
      const box = yield* g.box(modal)
      yield* Effect.promise(async () => {
        await g.page.mouse.move(box.x + 100, box.y + 50)
        await g.page.mouse.down()
        await g.page.mouse.move(1435, box.y + 50, { steps: 12 })
        await g.page.mouse.up()
        await g.page.locator(".md-side-sheet--modal").waitFor({ state: "detached" })
      })
      assert.strictEqual(yield* log(g), "Closed on request: swipe")
    })
  )

  it.effect("a standard sheet sits in the layout: surface, divider on its inner edge, no scrim", () =>
    Effect.gen(function* () {
      const g = yield* fresh()
      const frame = yield* g.box(`[data-demo="standard-side-frame"]`)
      const box = yield* g.box(standard)
      assert.strictEqual(box.width, 256)
      assert.strictEqual(box.x + box.width, frame.x + frame.width - 1, "against the frame's end")
      assert.strictEqual(box.height, frame.height - 2)
      const s = yield* g.style(standard, [
        "background-color",
        "border-left-width",
        "border-left-color",
        "border-top-left-radius"
      ])
      assert.strictEqual(hex(s["background-color"]), "#fef7ff")
      assert.strictEqual(px(s["border-left-width"]), 1)
      assert.strictEqual(hex(s["border-left-color"]), "#cac4d0")
      assert.strictEqual(px(s["border-top-left-radius"]), 0)
      const role = yield* Effect.promise(() => g.page.locator(standard).getAttribute("aria-modal"))
      assert.isNull(role, "not modal")
      yield* Effect.promise(async () => {
        await g.page.locator(`[data-demo="toggle-standard-side"]`).click()
        await g.page.locator(standard).waitFor({ state: "detached" })
      })
    })
  )

  it.effect("a standard sheet keeps its width while it slides: nothing inside reflows", () =>
    Effect.gen(function* () {
      const g = yield* fresh()
      // The harness asks for reduced motion; this one is about the motion.
      yield* Effect.promise(() => g.page.emulateMedia({ reducedMotion: "no-preference" }))
      const toggle = g.page.locator(`[data-demo="toggle-standard-side"]`)
      /** The sheet's width, headline height and room taken, on every frame of a toggle. */
      const sampleToggle = Effect.promise(async () => {
        const frames = g.page.evaluate(
          () =>
            new Promise<Array<ReadonlyArray<number>>>((done) => {
              const out: Array<ReadonlyArray<number>> = []
              const start = performance.now()
              const tick = () => {
                const sheet = document.querySelector(".md-side-sheet--standard")
                const headline = sheet?.querySelector(".md-side-sheet__headline")
                const room = sheet?.parentElement
                if (sheet && headline && room) {
                  out.push([sheet.clientWidth, headline.clientHeight, room.getBoundingClientRect().width])
                }
                if (performance.now() - start < 700) requestAnimationFrame(tick)
                else done(out)
              }
              tick()
            })
        )
        await toggle.click()
        return frames
      })
      for (const [name, frames] of [
        ["closing", yield* sampleToggle],
        ["opening", yield* sampleToggle]
      ] as const) {
        assert.isAbove(frames.length, 3, name)
        assert.strictEqual(new Set(frames.map((f) => f[0])).size, 1, `${name}: one width`)
        assert.strictEqual(new Set(frames.map((f) => f[1])).size, 1, `${name}: the headline never wraps`)
        assert.isTrue(
          frames.some((f) => f[2]! > 10 && f[2]! < 240),
          `${name}: the room it takes animates`
        )
      }
    })
  )

  it.effect("right to left, an end sheet sits on the left and a swipe to the left closes it", () =>
    Effect.gen(function* () {
      const g = yield* fresh()
      yield* Effect.promise(async () => {
        await g.page.evaluate(() => document.documentElement.setAttribute("dir", "rtl"))
        await g.page.locator(`[data-demo="open-sideModal"]`).click()
        await g.page.locator(`${modal}:not([data-starting-style])`).waitFor()
        await g.page.waitForTimeout(700)
      })
      const box = yield* g.box(modal)
      assert.deepStrictEqual([box.x, box.width], [0, 256])
      const s = yield* g.style(modal, ["border-top-right-radius", "border-top-left-radius"])
      assert.strictEqual(px(s["border-top-right-radius"]), 16)
      assert.strictEqual(px(s["border-top-left-radius"]), 0)
      yield* Effect.promise(async () => {
        await g.page.mouse.move(box.x + 160, box.y + 40)
        await g.page.mouse.down()
        await g.page.mouse.move(box.x + 5, box.y + 40, { steps: 12 })
        await g.page.mouse.up()
        await g.page.locator(".md-side-sheet--modal").waitFor({ state: "detached" })
        await g.page.evaluate(() => document.documentElement.removeAttribute("dir"))
      })
      assert.strictEqual(yield* log(g), "Closed on request: swipe")
    })
  )

  it.effect("dark colors", () =>
    Effect.gen(function* () {
      const g = yield* openSheet("sideModal", "dark")
      const s = yield* g.style(modal, ["background-color"])
      assert.strictEqual(hex(s["background-color"]), "#1d1b20")
      const h = yield* g.style(`${modal} .md-side-sheet__headline`, ["color"])
      assert.strictEqual(hex(h.color), "#cac4d0")
      const std = yield* g.style(standard, ["background-color", "border-left-color"])
      assert.strictEqual(hex(std["background-color"]), "#141218")
      assert.strictEqual(hex(std["border-left-color"]), "#49454f")
    })
  )
})

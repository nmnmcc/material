// Bottom sheets: sizes, colour roles, detents, the handle and swipes.
// https://m3.material.io/components/bottom-sheets/specs and md.comp.sheet.bottom tokens;
// the cap at half the window from https://m3.material.io/components/bottom-sheets/guidelines (Visibility).
import { assert, layer } from "@effect/vitest"
import { Effect } from "effect"
import { Gallery, navigate, type GalleryPage, hex, px, settleMotion } from "./Gallery.ts"

const sheet = ".md-bottom-sheet:not([data-ending-style])"

/** Opens the sheets page afresh, presses a trigger and waits for the sheet to settle. */
const openSheet = Effect.fnUntraced(function* (which: string, colorScheme: "light" | "dark" = "light") {
  const g = yield* Gallery
  yield* g.open("sheets", { colorScheme })
  yield* Effect.promise(async () => {
    await navigate(g.page)
    await g.page.locator(`[data-demo="open-${which}"]`).click()
    await g.page.locator(`${sheet}:not([data-starting-style])`).first().waitFor()
    await settleMotion(g.page)
  })
  return g
})

const log = (g: GalleryPage) => Effect.promise(() => g.page.locator(`[data-demo="log"]`).textContent())

layer(Gallery.layer)("BottomSheet conformance", (it) => {
  it.effect("a modal sheet: surface container low, 28dp top corners, 640dp wide and centered", () =>
    Effect.gen(function* () {
      const g = yield* openSheet("bottomModal")
      const box = yield* g.box(sheet)
      assert.strictEqual(box.width, 640)
      assert.strictEqual(box.x, (1440 - 640) / 2)
      assert.strictEqual(box.y + box.height, 1000, "on the bottom edge")
      assert.isAbove(box.y, 500, "no taller than half the window, so at its content's height")
      const statuses = yield* Effect.promise(() => g.page.locator(`${sheet} [role="status"]`).count())
      assert.strictEqual(statuses, 0, "no detents")
      const s = yield* g.style(sheet, [
        "background-color",
        "border-top-left-radius",
        "border-top-right-radius",
        "border-bottom-left-radius",
        "box-shadow"
      ])
      assert.strictEqual(hex(s["background-color"]), "#f7f2fa")
      assert.strictEqual(px(s["border-top-left-radius"]), 28)
      assert.strictEqual(px(s["border-top-right-radius"]), 28)
      assert.strictEqual(px(s["border-bottom-left-radius"]), 0)
      assert.include(s["box-shadow"], "0px 1px 3px 1px", "level 1")
      const scrim = yield* g.style(".md-bottom-sheet__scrim", ["background-color", "opacity"])
      assert.strictEqual(hex(scrim["background-color"]), "#00000052")
      assert.strictEqual(Number(scrim.opacity), 1)
    })
  )

  it.effect("the header is 36dp with a 32 × 4dp on surface variant handle 16dp from the top", () =>
    Effect.gen(function* () {
      const g = yield* openSheet("bottomModal")
      const box = yield* g.box(sheet)
      const header = yield* g.box(`${sheet} .md-bottom-sheet__header`)
      assert.strictEqual(header.height, 36)
      const bar = yield* g.box(`${sheet} .md-bottom-sheet__handle-bar`)
      assert.deepStrictEqual([bar.width, bar.height], [32, 4])
      assert.strictEqual(bar.y - box.y, 16)
      assert.strictEqual(bar.x + 16, box.x + box.width / 2, "centered")
      const s = yield* g.style(`${sheet} .md-bottom-sheet__handle-bar`, ["background-color", "border-top-left-radius"])
      assert.strictEqual(hex(s["background-color"]), "#49454f")
      assert.isAtLeast(px(s["border-top-left-radius"]), 2)
    })
  )

  it.effect("a standard sheet casts the level 1 shadow, has no scrim and leaves the page usable", () =>
    Effect.gen(function* () {
      const g = yield* openSheet("bottomStandard")
      const s = yield* g.style(sheet, ["box-shadow", "background-color"])
      assert.include(s["box-shadow"], "0px 1px 3px 1px", "level 1")
      assert.strictEqual(hex(s["background-color"]), "#f7f2fa")
      const scrims = yield* Effect.promise(() => g.page.locator(".md-bottom-sheet__scrim").count())
      assert.strictEqual(scrims, 0)
      // A press on the page reaches it.
      yield* Effect.promise(() => g.page.locator(`[data-demo="toggle-standard-side"]`).click({ timeout: 2000 }))
      const label = yield* Effect.promise(() => g.page.locator(`[data-demo="toggle-standard-side"]`).textContent())
      assert.strictEqual(label, "Show standard sheet")
    })
  )

  it.effect("detents: half the window, the handle moves between them from the keyboard", () =>
    Effect.gen(function* () {
      const g = yield* openSheet("bottomDetents")
      const half = yield* g.box(sheet)
      assert.strictEqual(half.y, 500, "rests at half the window")
      const focused = yield* Effect.promise(() =>
        g.page.evaluate(() => document.activeElement?.getAttribute("aria-label"))
      )
      assert.strictEqual(focused, "Drag handle", "the handle takes focus first")
      const status = yield* Effect.promise(() => g.page.locator(`${sheet} [role="status"]`).textContent())
      assert.strictEqual(status, "Partially expanded")
      yield* Effect.promise(async () => {
        await g.page.keyboard.press("ArrowUp")
        await settleMotion(g.page)
      })
      const full = yield* g.box(sheet)
      assert.strictEqual(full.y + full.height, 1000, "fully shown")
      assert.isBelow(full.y, 500)
      assert.strictEqual(yield* log(g), "Snapped to 1")
      const expanded = yield* Effect.promise(() => g.page.locator(`${sheet} [role="status"]`).textContent())
      assert.strictEqual(expanded, "Expanded")
      yield* Effect.promise(async () => {
        await g.page.keyboard.press("Enter")
        await settleMotion(g.page)
      })
      assert.strictEqual(yield* log(g), "Snapped to 0.5", "Enter cycles to the next detent")
    })
  )

  it.effect("a modal sheet taller than half the window opens at half; it can be pulled to its full height", () =>
    Effect.gen(function* () {
      const g = yield* openSheet("bottomTall")
      const half = yield* g.box(sheet)
      assert.strictEqual(half.y, 500, "capped at half the window")
      const status = g.page.locator(`${sheet} [role="status"]`)
      assert.strictEqual(yield* Effect.promise(() => status.textContent()), "Partially expanded")
      assert.strictEqual((yield* g.box(`${sheet} .md-bottom-sheet__header`)).height, 48, "resizable header")
      // A drag up from the header pulls it to its full height: 56dp below the top past 640dp.
      yield* Effect.promise(async () => {
        await g.page.mouse.move(half.x + 100, half.y + 18)
        await g.page.mouse.down()
        await g.page.mouse.move(half.x + 100, 100, { steps: 12 })
        await g.page.mouse.up()
        await settleMotion(g.page)
      })
      const full = yield* g.box(sheet)
      assert.strictEqual(full.y, 56)
      assert.strictEqual(full.y + full.height, 1000, "on the bottom edge")
      assert.strictEqual(yield* log(g), "Snapped to 1")
      assert.strictEqual(yield* Effect.promise(() => status.textContent()), "Expanded")
      // Expanded, the content scrolls inside the sheet.
      const scrolls = yield* Effect.promise(() =>
        g.page
          .locator(`${sheet} .md-bottom-sheet__content`)
          .evaluate((node) => node.scrollHeight > node.clientHeight && getComputedStyle(node).overflowY === "auto")
      )
      assert.isTrue(scrolls)
      // Closed and opened again, it starts at half.
      yield* Effect.promise(async () => {
        await g.page.keyboard.press("Escape")
        await g.page.locator(".md-bottom-sheet").waitFor({ state: "detached" })
        await g.page.locator(`[data-demo="open-bottomTall"]`).click()
        await g.page.locator(`${sheet}:not([data-starting-style])`).first().waitFor()
        await settleMotion(g.page)
      })
      assert.strictEqual((yield* g.box(sheet)).y, 500)
    })
  )

  it.effect("the cap follows the window: a resize below half the content's height caps it again", () =>
    Effect.gen(function* () {
      const g = yield* openSheet("bottomModal")
      const before = yield* g.box(sheet)
      // A window a little less than twice the sheet's height.
      const height = 2 * Math.floor(before.height - 20)
      yield* Effect.promise(async () => {
        await g.page.setViewportSize({ width: 1440, height })
        await settleMotion(g.page)
      })
      const capped = yield* g.box(sheet)
      yield* Effect.promise(() => g.page.setViewportSize({ width: 1440, height: 1000 }))
      assert.strictEqual(capped.y, height / 2)
    })
  )

  it.effect("a drag down from the header asks to close", () =>
    Effect.gen(function* () {
      const g = yield* openSheet("bottomModal")
      const box = yield* g.box(sheet)
      yield* Effect.promise(async () => {
        await g.page.mouse.move(box.x + 100, box.y + 18)
        await g.page.mouse.down()
        await g.page.mouse.move(box.x + 100, 995, { steps: 12 })
        await g.page.mouse.up()
        await g.page.locator(".md-bottom-sheet").waitFor({ state: "detached" })
      })
      assert.strictEqual(yield* log(g), "Closed on request: swipe")
    })
  )

  it.effect("a refused swipe settles back", () =>
    Effect.gen(function* () {
      const g = yield* openSheet("bottomStandard")
      const box = yield* g.box(sheet)
      yield* Effect.promise(async () => {
        await g.page.mouse.move(box.x + 100, box.y + 18)
        await g.page.mouse.down()
        await g.page.mouse.move(box.x + 100, 998, { steps: 12 })
        await g.page.mouse.up()
        await settleMotion(g.page)
      })
      assert.strictEqual(yield* log(g), "Refused a close request: swipe")
      const after = yield* g.box(sheet)
      assert.strictEqual(after.y, box.y)
    })
  )

  it.effect("Escape asks to close", () =>
    Effect.gen(function* () {
      const g = yield* openSheet("bottomModal")
      yield* Effect.promise(async () => {
        await g.page.keyboard.press("Escape")
        await g.page.locator(".md-bottom-sheet").waitFor({ state: "detached" })
      })
      assert.strictEqual(yield* log(g), "Closed on request: escape-key")
    })
  )

  it.effect("past 640dp the sheet keeps 56dp from the top and sides; compact windows 72dp from the top", () =>
    Effect.gen(function* () {
      const g = yield* openSheet("bottomModal")
      const wide = yield* g.style(sheet, ["max-height", "max-width"])
      assert.include(wide["max-height"], "56px")
      assert.include(wide["max-width"], "112px")
      yield* Effect.promise(() => g.page.setViewportSize({ width: 600, height: 1000 }))
      const compact = yield* g.style(sheet, ["max-height"])
      const box = yield* g.box(sheet)
      yield* Effect.promise(() => g.page.setViewportSize({ width: 1440, height: 1000 }))
      assert.include(compact["max-height"], "72px")
      assert.strictEqual(box.width, 600)
    })
  )

  it.effect("a click on the handle cycles the detents; the resizable header is 48dp", () =>
    Effect.gen(function* () {
      const g = yield* openSheet("bottomDetents")
      assert.strictEqual((yield* g.box(`${sheet} .md-bottom-sheet__header`)).height, 48)
      const grip = g.page.locator(`${sheet} .md-bottom-sheet__grip`)
      yield* Effect.promise(async () => {
        await grip.click()
        await settleMotion(g.page)
      })
      assert.strictEqual(yield* log(g), "Snapped to 1")
      yield* Effect.promise(async () => {
        await grip.click()
        await settleMotion(g.page)
      })
      assert.strictEqual(yield* log(g), "Snapped to 0.5")
    })
  )

  it.effect("without detents a click on the handle closes; a drag from it moves the sheet", () =>
    Effect.gen(function* () {
      const g = yield* openSheet("bottomModal")
      const bar = yield* g.box(`${sheet} .md-bottom-sheet__handle-bar`)
      yield* Effect.promise(async () => {
        await g.page.mouse.move(bar.x + 16, bar.y + 2)
        await g.page.mouse.down()
        await g.page.mouse.move(bar.x + 16, bar.y + 22, { steps: 4 })
        await g.page.mouse.up()
        await settleMotion(g.page)
      })
      assert.strictEqual(yield* log(g), "", "a short drag settles back and asks nothing")
      yield* Effect.promise(async () => {
        await g.page.locator(`${sheet} .md-bottom-sheet__grip`).click()
        await g.page.locator(".md-bottom-sheet").waitFor({ state: "detached" })
      })
      assert.strictEqual(yield* log(g), "Closed on request: close-press")
    })
  )

  it.effect("dark colors", () =>
    Effect.gen(function* () {
      const g = yield* openSheet("bottomModal", "dark")
      const s = yield* g.style(sheet, ["background-color"])
      assert.strictEqual(hex(s["background-color"]), "#1d1b20")
      const bar = yield* g.style(`${sheet} .md-bottom-sheet__handle-bar`, ["background-color"])
      assert.strictEqual(hex(bar["background-color"]), "#cac4d0")
    })
  )
})

// Scroll field sizes, type, colors, states, targets and scrolling against
// https://m3.material.io/components/scroll-fields/specs and md.comp.scroll-field.
import { assert, layer } from "@effect/vitest"
import { Effect } from "effect"
import { Gallery, hex, px } from "./Gallery.ts"

const field = (id: string) => `[data-demo="${id}"] .md-scroll-field`
const box = (id: string) => `${field(id)}__box`
const list = (id: string) => `${field(id)} [role=listbox]`
const selected = (id: string) => `${field(id)}__item[data-selected]`
const neighbor = (id: string) => `${field(id)}__item[aria-selected="true"] + div`

const near = (actual: number, expected: number, label: string, tolerance = 0.6) =>
  assert.isTrue(Math.abs(actual - expected) <= tolerance, `${label}: ${actual} ≠ ${expected}`)

/** The selected value's text and how far its slot's centre is from the container's. */
const centred = (g: Gallery["Service"], id: string) =>
  Effect.promise(() =>
    g.page.locator(field(id)).evaluate((root) => {
      const item = root.querySelector("[data-selected]")!.getBoundingClientRect()
      const container = root.querySelector(".md-scroll-field__box")!.getBoundingClientRect()
      return {
        text: root.querySelector("[data-selected]")!.textContent,
        offset: item.y + item.height / 2 - (container.y + container.height / 2),
        scrollTop: root.querySelector("[role=listbox]")!.scrollTop
      }
    })
  )

const settledOn = (g: Gallery["Service"], id: string, text: string) =>
  Effect.promise(async () => {
    await g.page.waitForFunction(
      ([selector, expected]) => {
        const root = document.querySelector(selector)!
        const item = root.querySelector("[data-selected]")
        if (item === null || item.textContent !== expected) return false
        const a = item.getBoundingClientRect()
        const b = root.querySelector(".md-scroll-field__box")!.getBoundingClientRect()
        return Math.abs(a.y + a.height / 2 - (b.y + b.height / 2)) < 1
      },
      [field(id), text] as const
    )
  })

/** Brings the field on screen and returns its container's centre. */
const centreOf = (g: Gallery["Service"], id: string) =>
  Effect.promise(async () => {
    const target = g.page.locator(box(id))
    await target.scrollIntoViewIfNeeded()
    const b = (await target.boundingBox())!
    return { x: b.x + b.width / 2, y: b.y + b.height / 2, top: b.y, bottom: b.y + b.height }
  })

layer(Gallery.layer)("ScrollField conformance", (it) => {
  it.effect("each size has its minimum width, 120dp height and large corners", () =>
    Effect.gen(function* () {
      const g = yield* Gallery
      yield* g.open("scroll-fields")
      for (const [id, width, padding] of [
        ["small", 100, 16],
        ["medium", 120, 16],
        ["large", 186, 24]
      ] as const) {
        const b = yield* g.box(box(id))
        near(b.height, 120, `${id} height`)
        const item = yield* g.style(`${field(id)}__sizer`, ["padding-left", "padding-right"])
        assert.strictEqual(px(item["padding-left"]), padding)
        assert.strictEqual(px(item["padding-right"]), padding)
        // The widest value, as the sizer lays it out at the selected size.
        const text = yield* Effect.promise(() =>
          g.page.locator(`${field(id)}__sizer`).evaluate((sizer) =>
            Math.max(
              ...Array.from(sizer.children, (el) => {
                const range = document.createRange()
                range.selectNodeContents(el)
                return range.getBoundingClientRect().width
              })
            )
          )
        )
        // Hugs the widest value, down to the minimum, so it holds still while scrolling.
        near(b.width, Math.max(width, text + 2 * padding), `${id} width`, 6)
        assert.isTrue(b.width >= width)
        const s = yield* g.style(box(id), ["border-top-left-radius", "background-color"])
        assert.strictEqual(px(s["border-top-left-radius"]), 16)
        assert.strictEqual(hex(s["background-color"]), "#ffffff")
      }
    })
  )

  it.effect("values are 52dp apart, the selected one centred, larger and darker", () =>
    Effect.gen(function* () {
      const g = yield* Gallery
      yield* g.open("scroll-fields")
      const a = yield* g.style(selected("finite"), ["font-size", "font-weight", "color", "height"])
      assert.deepStrictEqual(
        [px(a["font-size"]), a["font-weight"], hex(a.color), px(a.height)],
        [57, "500", "#1d1b20", 52]
      )
      const i = yield* g.style(neighbor("finite"), ["font-size", "line-height", "font-weight", "color", "height"])
      assert.deepStrictEqual(
        [px(i["font-size"]), px(i["line-height"]), i["font-weight"], hex(i.color), px(i.height)],
        [45, 52, "400", "#79747e", 52]
      )
      const at = yield* centred(g, "finite")
      assert.strictEqual(at.text, "07")
      near(at.offset, 0, "centred")
      // Twelve values repeated: the loop starts in its middle copy.
      const loop = yield* centred(g, "loop")
      assert.strictEqual(loop.text, "59")
      near(loop.offset, 0, "loop centred")
    })
  )

  it.effect("neighbor targets are at least 48dp and reach outside the container", () =>
    Effect.gen(function* () {
      const g = yield* Gallery
      yield* g.open("scroll-fields")
      const container = yield* g.box(box("finite"))
      const above = yield* g.box(`${field("finite")}__target--above`)
      const below = yield* g.box(`${field("finite")}__target--below`)
      const slot = (container.height - 52) / 2
      near(above.height + slot, 48, "target above")
      near(below.height + slot, 48, "target below")
      near(above.y + above.height, container.y, "above the container")
      near(below.y, container.y + container.height, "below the container")
      // A taller field shows its neighbors whole and needs none.
      const tall = yield* g.box(`${field("custom")}__target--above`)
      near(tall.height, 0, "tall field")
    })
  )

  it.effect("a tap, inside or just outside, and the wheel move one value and centre it", () =>
    Effect.gen(function* () {
      const g = yield* Gallery
      yield* g.open("scroll-fields")
      const p = yield* centreOf(g, "finite")
      yield* Effect.promise(() => g.page.mouse.click(p.x, p.bottom - 10))
      yield* settledOn(g, "finite", "08")
      yield* Effect.promise(() => g.page.mouse.click(p.x, p.top - 8))
      yield* settledOn(g, "finite", "07")
      yield* Effect.promise(async () => {
        await g.page.mouse.move(p.x, p.y)
        await g.page.mouse.wheel(0, 52)
      })
      yield* Effect.promise(() =>
        g.page.waitForFunction(() =>
          document.querySelector("[data-demo=log]")!.textContent.startsWith("Last picked: finite")
        )
      )
      yield* Effect.promise(() => g.page.waitForTimeout(600))
      const at = yield* centred(g, "finite")
      near(at.offset, 0, "snapped after the wheel")
      assert.notStrictEqual(at.text, "07")
    })
  )

  it.effect("a mouse drag scrolls and snaps, and picks on release", () =>
    Effect.gen(function* () {
      const g = yield* Gallery
      yield* g.open("scroll-fields")
      const p = yield* centreOf(g, "finite")
      yield* Effect.promise(async () => {
        await g.page.mouse.move(p.x, p.y)
        await g.page.mouse.down()
        await g.page.mouse.move(p.x, p.y + 50, { steps: 5 })
        await g.page.mouse.move(p.x, p.y + 104, { steps: 5 })
        await g.page.waitForTimeout(150)
        await g.page.mouse.up()
      })
      yield* settledOn(g, "finite", "05")
      yield* Effect.promise(() =>
        g.page.waitForFunction(
          () => document.querySelector("[data-demo=log]")!.textContent === "Last picked: finite: 05"
        )
      )
    })
  )

  it.effect("keys go round a loop, which returns to its middle copy", () =>
    Effect.gen(function* () {
      const g = yield* Gallery
      yield* g.open("scroll-fields")
      const start = (yield* centred(g, "loop")).scrollTop
      yield* Effect.promise(async () => {
        await g.page.locator(list("loop")).focus()
        await g.page.keyboard.press("ArrowDown")
      })
      yield* settledOn(g, "loop", "00")
      // One step on from the last value of the middle copy is the next copy's
      // first, which is shown again as the middle copy's.
      yield* Effect.promise(() => g.page.waitForTimeout(400))
      near((yield* centred(g, "loop")).scrollTop, start - 59 * 52, "recentred")
      for (let i = 0; i < 2; i++) yield* Effect.promise(() => g.page.keyboard.press("ArrowUp"))
      yield* settledOn(g, "loop", "58")
    })
  )

  it.effect("a new value or new options from the caller move the list", () =>
    Effect.gen(function* () {
      const g = yield* Gallery
      yield* g.open("scroll-fields")
      // 59 to 02 is three values on, round the loop.
      yield* Effect.promise(() => g.page.locator(`[data-demo="set"]`).click())
      yield* settledOn(g, "loop", "02")
      const month = `[data-demo="date"] .md-scroll-field-group__field:nth-child(1) [role=listbox]`
      const day = `[data-demo="date"] .md-scroll-field-group__field:nth-child(2) [role=listbox]`
      yield* Effect.promise(async () => {
        await g.page.locator(day).focus()
        await g.page.keyboard.press("End")
        await g.page.locator(month).focus()
        await g.page.keyboard.type("Feb")
      })
      yield* Effect.promise(() =>
        g.page.waitForFunction((selector) => {
          const listbox = document.querySelector(selector)!
          const item = listbox.querySelector("[data-selected]")!.getBoundingClientRect()
          const frame = listbox.getBoundingClientRect()
          return (
            listbox.querySelectorAll("[role=option]:not([aria-hidden])").length === 28 &&
            listbox.querySelector("[data-selected]")!.textContent === "28" &&
            Math.abs(item.y + item.height / 2 - (frame.y + frame.height / 2)) < 1
          )
        }, day)
      )
    })
  )

  it.effect("hover and focus lay state layers, and focus draws the ring outside", () =>
    Effect.gen(function* () {
      const g = yield* Gallery
      yield* g.open("scroll-fields")
      yield* Effect.promise(() => g.page.locator(box("small")).hover())
      yield* Effect.promise(() => g.page.waitForTimeout(100))
      const hover = yield* g.style(box("small"), ["opacity", "background-color"], "::before")
      near(Number(hover.opacity), 0.08, "hover", 0.001)
      assert.strictEqual(hex(hover["background-color"]), "#1d1b20")
      // A press focuses the list without the ring.
      yield* Effect.promise(() => g.page.locator(box("medium")).click({ position: { x: 20, y: 60 } }))
      const pressed = yield* g.style(box("medium"), ["outline-style"])
      assert.strictEqual(pressed["outline-style"], "none")
      yield* Effect.promise(async () => {
        await g.page.mouse.move(0, 0)
        await g.page.locator(list("finite")).focus()
        await g.page.keyboard.press("Shift")
        await g.page.waitForTimeout(100)
      })
      const focus = yield* g.style(box("finite"), ["opacity"], "::before")
      near(Number(focus.opacity), 0.1, "focus", 0.001)
      const ring = yield* g.style(box("finite"), ["outline-width", "outline-offset", "outline-color"])
      assert.deepStrictEqual(
        [px(ring["outline-width"]), px(ring["outline-offset"]), hex(ring["outline-color"])],
        [3, 2, "#625b71"]
      )
    })
  )

  it.effect("the text field is the active state: a 2dp primary outline and primary value", () =>
    Effect.gen(function* () {
      const g = yield* Gallery
      yield* g.open("scroll-fields")
      const before = yield* g.box(box("finite"))
      yield* Effect.promise(async () => {
        await g.page.locator(list("finite")).focus()
        await g.page.keyboard.press("Enter")
      })
      const input = `${field("finite")}__input`
      yield* Effect.promise(() => g.page.locator(input).waitFor())
      // The color and outline fade in on the fast effects spring.
      yield* Effect.promise(() => g.page.waitForTimeout(300))
      const s = yield* g.style(input, ["font-size", "font-weight", "color", "caret-color", "text-align"])
      assert.deepStrictEqual(
        [px(s["font-size"]), s["font-weight"], hex(s.color), hex(s["caret-color"]), s["text-align"]],
        [57, "500", "#6750a4", "#6750a4", "center"]
      )
      const outline = yield* g.style(box("finite"), ["border-top-width", "border-top-color"], "::after")
      assert.deepStrictEqual([px(outline["border-top-width"]), hex(outline["border-top-color"])], [2, "#6750a4"])
      // The field does not move or resize, and the value stays where it was.
      const after = yield* g.box(box("finite"))
      assert.deepStrictEqual([after.width, after.height], [before.width, before.height])
      const inputBox = yield* g.box(input)
      near(inputBox.y + inputBox.height / 2, after.y + after.height / 2, "value centred")
      // The caret follows the value, and the first digit typed replaces it.
      yield* Effect.promise(() => g.page.keyboard.type("9"))
      assert.strictEqual(yield* Effect.promise(() => g.page.locator(input).inputValue()), "9")
      yield* Effect.promise(() => g.page.keyboard.press("Enter"))
      yield* settledOn(g, "finite", "09")
    })
  )

  it.effect("the toggle swaps the field last used to a text field, with no ring after a press", () =>
    Effect.gen(function* () {
      const g = yield* Gallery
      yield* g.open("scroll-fields")
      yield* Effect.promise(async () => {
        await g.page.locator(list("time-minute")).count()
        await g.page.locator(`[data-demo="time"] [role=listbox]`).nth(1).focus()
        await g.page.locator(`[data-demo="time"] button`).click()
      })
      const focused = () =>
        g.page.evaluate(() => [document.activeElement?.tagName, document.activeElement?.getAttribute("aria-label")])
      yield* Effect.promise(() => g.page.waitForFunction(() => document.activeElement?.tagName === "INPUT"))
      assert.deepStrictEqual(yield* Effect.promise(focused), ["INPUT", "Minute"])
      const ring = yield* g.style(`[data-demo="time"] .md-scroll-field__box:has(input:focus)`, ["outline-style"])
      assert.strictEqual(ring["outline-style"], "none")
      // The other field shows its value alone, without the active outline.
      const other = yield* g.style(`[data-demo="time"] .md-scroll-field__input:not(:focus)`, ["color"])
      assert.strictEqual(hex(other.color), "#1d1b20")
    })
  )

  it.effect("disabled fields are 38% and errors are marked under the field", () =>
    Effect.gen(function* () {
      const g = yield* Gallery
      yield* g.open("scroll-fields")
      const container = yield* g.style(box("disabled"), ["background-color"])
      assert.match(hex(container["background-color"]), /^#ffffff6[01]$/)
      const value = yield* g.style(selected("disabled"), ["color"])
      assert.match(hex(value.color), /^#1d1b206[01]$/)
      const other = yield* g.style(neighbor("disabled"), ["color"])
      assert.match(hex(other.color), /^#79747e6[01]$/)
      const outline = yield* g.style(box("disabled-input"), ["border-top-color"], "::after")
      assert.match(hex(outline["border-top-color"]), /^#1d1b206[01]$/)

      const bad = yield* g.style(box("error"), ["border-top-color"], "::after")
      assert.strictEqual(hex(bad["border-top-color"]), "#b3261e")
      const message = `${field("error")}__error`
      const m = yield* g.style(message, ["color", "font-size", "line-height"])
      assert.deepStrictEqual([hex(m.color), px(m["font-size"]), px(m["line-height"])], ["#b3261e", 12, 16])
      const e = yield* g.box(message)
      const b = yield* g.box(box("error"))
      assert.isTrue(e.y >= b.y + b.height && e.width <= b.width + 0.5, "message under the field")
    })
  )

  it.effect("custom sizes and filling keep the value centred", () =>
    Effect.gen(function* () {
      const g = yield* Gallery
      yield* g.open("scroll-fields")
      const custom = yield* g.box(box("custom"))
      assert.deepStrictEqual([custom.width, custom.height], [200, 200])
      near((yield* centred(g, "custom")).offset, 0, "custom centred")
      const fill = yield* g.box(box("fill"))
      near(fill.width, 360, "fill width")
    })
  )

  it.effect("dark and forced colors", () =>
    Effect.gen(function* () {
      const g = yield* Gallery
      yield* g.open("scroll-fields", { colorScheme: "dark" })
      const s = yield* g.style(box("small"), ["background-color"])
      assert.strictEqual(hex(s["background-color"]), "#0f0d13")
      const i = yield* g.style(neighbor("finite"), ["color"])
      assert.strictEqual(hex(i.color), "#938f99")
      yield* Effect.promise(async () => {
        await g.page.emulateMedia({ forcedColors: "active" })
        await g.page.waitForTimeout(300)
      })
      // Safari has no forced colors.
      if (yield* Effect.promise(() => g.page.evaluate(() => matchMedia("(forced-colors: active)").matches))) {
        const edge = yield* g.style(box("small"), ["border-top-width", "border-top-style"], "::after")
        assert.deepStrictEqual([px(edge["border-top-width"]), edge["border-top-style"]], [1, "solid"])
        const colors = yield* g.style(neighbor("finite"), ["color"])
        const value = yield* g.style(selected("finite"), ["color"])
        assert.strictEqual(colors.color, value.color)
      }
      yield* Effect.promise(() => g.page.emulateMedia({ forcedColors: "none" }))
    })
  )
})

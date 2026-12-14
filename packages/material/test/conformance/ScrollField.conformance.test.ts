// Scroll field sizes, type, colors, states, targets, scrolling, flings and the
// caret against https://m3.material.io/components/scroll-fields/specs (the
// anatomy diagram's cursor: 2dp, 48dp, primary; white in high contrast),
// https://m3.material.io/components/scroll-fields/guidelines (values quick to
// scroll to) and md.comp.scroll-field. Fling and blink timing follow Compose
// Material 3's ScrollField and cursor.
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
  g.until(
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

/**
 * The caret bar of `id`'s field: its size, color and left edge, where the
 * value's end falls in the field's own type (a probe laid out like the
 * input), and the vertical centres of the bar and the container.
 */
const caretOf = (g: Gallery["Service"], id: string) =>
  Effect.promise(() =>
    g.page.locator(field(id)).evaluate((root) => {
      const caret = root.querySelector(".md-scroll-field__caret")!
      const input = root.querySelector("input")!
      const bar = getComputedStyle(caret, "::before")
      const at = caret.getBoundingClientRect()
      const style = getComputedStyle(input)
      const probe = document.createElement("span")
      Object.assign(probe.style, {
        position: "absolute",
        whiteSpace: "pre",
        fontFamily: style.fontFamily,
        fontSize: style.fontSize,
        fontWeight: style.fontWeight,
        letterSpacing: style.letterSpacing
      })
      probe.dir = style.direction
      probe.textContent = input.value
      root.append(probe)
      const text = probe.getBoundingClientRect().width
      probe.remove()
      const line = input.getBoundingClientRect()
      const container = root.querySelector(".md-scroll-field__box")!.getBoundingClientRect()
      const top = at.top + Number.parseFloat(bar.top)
      return {
        visible: caret.hasAttribute("data-visible"),
        width: Number.parseFloat(bar.width),
        height: Number.parseFloat(bar.height),
        color: bar.backgroundColor,
        left: at.left + Number.parseFloat(bar.left) + Number.parseFloat(bar.translate.split(" ")[0] || "0"),
        // The value is centred, so it ends half its width from the middle.
        end: style.direction === "rtl" ? line.left + line.width / 2 - text / 2 : line.left + line.width / 2 + text / 2,
        centre: top + Number.parseFloat(bar.height) / 2,
        boxCentre: container.top + container.height / 2,
        native: style.caretColor
      }
    })
  )

/** The times between the next `count` blinks of `id`'s caret, in ms. */
const blinks = (g: Gallery["Service"], id: string, count: number) =>
  Effect.promise(() =>
    g.page.locator(`${field(id)}__caret`).evaluate(
      (caret, n) =>
        new Promise<Array<number>>((resolve) => {
          const times: Array<number> = []
          const observer = new MutationObserver(() => {
            times.push(performance.now())
            if (times.length <= n) return
            observer.disconnect()
            resolve(times.slice(1).map((time, i) => time - times[i]!))
          })
          observer.observe(caret, { attributes: true, attributeFilter: ["data-visible"] })
        }),
      count
    )
  )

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
      // The tap above already logged 07: wait for the wheel's own pick.
      yield* g.until(() => {
        const log = document.querySelector("[data-demo=log]")!.textContent
        return log.startsWith("Last picked: finite") && log !== "Last picked: finite: 07"
      })
      yield* g.settle()
      const at = yield* centred(g, "finite")
      near(at.offset, 0, "snapped after the wheel")
      assert.notStrictEqual(at.text, "07")
    })
  )

  it.effect("a scroll the engine animates, as a wheel's with smooth scrolling, runs to its end", () =>
    Effect.gen(function* () {
      const g = yield* Gallery
      yield* g.open("scroll-fields")
      yield* settledOn(g, "finite", "07")
      // Written to, the list would end the engine's animation where it is.
      yield* Effect.promise(() =>
        g.page.locator(list("finite")).evaluate((node) => node.scrollBy({ top: 2 * 52, behavior: "smooth" }))
      )
      yield* g.until(() => document.querySelector("[data-demo=log]")!.textContent === "Last picked: finite: 09")
      yield* settledOn(g, "finite", "09")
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
        await g.page.mouse.move(p.x, p.y + 100, { steps: 5 })
        // Part of the gesture, not a wait for the page: held still past the
        // 40ms after which Compose's velocity tracker counts no movement.
        await g.page.waitForTimeout(150)
        await g.page.mouse.up()
      })
      yield* settledOn(g, "finite", "05")
      yield* g.until(() => document.querySelector("[data-demo=log]")!.textContent === "Last picked: finite: 05")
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
      yield* g.until(([selector, top]) => Math.abs(document.querySelector(selector)!.scrollTop - top) <= 0.6, [
        list("loop"),
        start - 59 * 52
      ] as const)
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
      yield* g.until((selector) => {
        const listbox = document.querySelector(selector)!
        const item = listbox.querySelector("[data-selected]")!.getBoundingClientRect()
        const frame = listbox.getBoundingClientRect()
        return (
          listbox.querySelectorAll("[role=option]:not([aria-hidden])").length === 28 &&
          listbox.querySelector("[data-selected]")!.textContent === "28" &&
          Math.abs(item.y + item.height / 2 - (frame.y + frame.height / 2)) < 1
        )
      }, day)
    })
  )

  it.effect("hover and focus lay state layers, and focus draws the ring outside", () =>
    Effect.gen(function* () {
      const g = yield* Gallery
      yield* g.open("scroll-fields")
      yield* Effect.promise(() => g.page.locator(box("small")).hover())
      yield* g.settle(box("small"))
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
      })
      yield* g.settle(box("finite"))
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
      yield* g.settle(field("finite"))
      const s = yield* g.style(input, ["font-size", "font-weight", "color", "text-align"])
      assert.deepStrictEqual(
        [px(s["font-size"]), s["font-weight"], hex(s.color), s["text-align"]],
        [57, "500", "#6750a4", "center"]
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

  it.effect("a fling carries the list on past the drag and settles on a value", () =>
    Effect.gen(function* () {
      const g = yield* Gallery
      yield* g.open("scroll-fields")
      const p = yield* centreOf(g, "fling")
      yield* Effect.promise(async () => {
        await g.page.mouse.move(p.x, p.y)
        await g.page.mouse.down()
        // Part of the gesture: 30px every few ms, well over 1000dp/s.
        for (let i = 1; i <= 6; i++) {
          await g.page.mouse.move(p.x, p.y - i * 30)
          await g.page.waitForTimeout(8)
        }
        await g.page.mouse.up()
      })
      yield* g.until(() => document.querySelector("[data-demo=log]")!.textContent.startsWith("Last picked: fling"))
      yield* g.settle()
      const at = yield* centred(g, "fling")
      near(at.offset, 0, "centred after the fling")
      // The 180px drag alone moves three values; the fling carries on further.
      assert.isAtLeast(Number(at.text), 2006, `flung to ${at.text}`)
      assert.strictEqual(
        yield* Effect.promise(() => g.page.locator("[data-demo=log]").textContent()),
        `Last picked: fling: ${at.text}`
      )
    })
  )

  it.effect("without motion a fling lands at once where it would have come to rest", () =>
    Effect.gen(function* () {
      const g = yield* Gallery
      yield* g.open("scroll-fields")
      yield* Effect.promise(() => g.page.emulateMedia({ reducedMotion: "reduce" }))
      const p = yield* centreOf(g, "fling")
      yield* Effect.promise(async () => {
        await g.page.mouse.move(p.x, p.y)
        await g.page.mouse.down()
        for (let i = 1; i <= 6; i++) {
          await g.page.mouse.move(p.x, p.y + i * 30)
          await g.page.waitForTimeout(8)
        }
        await g.page.mouse.up()
      })
      yield* g.frames(2)
      const at = yield* centred(g, "fling")
      near(at.offset, 0, "at rest")
      // The 180px drag alone moves three values; the fling carries on further.
      assert.isAtMost(Number(at.text), 1996, `flung to ${at.text}`)
      yield* Effect.promise(() => g.page.emulateMedia({ reducedMotion: "no-preference" }))
    })
  )

  it.effect("the caret is the specs': 2dp wide, 48dp tall, primary, at the end of the value", () =>
    Effect.gen(function* () {
      const g = yield* Gallery
      yield* g.open("scroll-fields")
      const input = `${field("input")}__input`
      yield* Effect.promise(() => g.page.locator(input).focus())
      yield* g.until(
        (selector) => document.querySelector(selector)!.hasAttribute("data-visible"),
        `${field("input")}__caret`
      )
      const c = yield* caretOf(g, "input")
      assert.deepStrictEqual([c.width, c.height, hex(c.color)], [2, 48, "#6750a4"])
      // The native caret is not drawn.
      assert.strictEqual(hex(c.native), "#00000000")
      near(c.left, c.end, "after the value", 1)
      near(c.centre, c.boxCentre, "centred on the line")
      // Typing moves it and shows it at once.
      yield* Effect.promise(() => g.page.keyboard.type("1"))
      yield* g.until((selector) => document.querySelector<HTMLInputElement>(selector)!.value === "1", input)
      yield* g.frames(2)
      const typed = yield* caretOf(g, "input")
      assert.isTrue(typed.visible)
      near(typed.left, typed.end, "after the typed text", 1)
      // A selected range shows the selection instead of the caret.
      yield* Effect.promise(() => g.page.locator(input).evaluate((el: HTMLInputElement) => el.select()))
      yield* g.until(
        (selector) => !document.querySelector(selector)!.hasAttribute("data-visible"),
        `${field("input")}__caret`
      )
      yield* Effect.promise(() => g.page.keyboard.press("Escape"))
    })
  )

  it.effect("the caret blinks 500ms on and 500ms off, and holds still without motion", () =>
    Effect.gen(function* () {
      const g = yield* Gallery
      yield* g.open("scroll-fields")
      const input = `${field("input")}__input`
      yield* Effect.promise(async () => {
        await g.page.emulateMedia({ reducedMotion: "no-preference" })
        await g.page.locator(input).focus()
      })
      for (const interval of yield* blinks(g, "input", 3)) near(interval, 500, "blink", 100)
      // Without motion: shown, and no blink for over a second.
      yield* Effect.promise(async () => {
        await g.page.locator(input).blur()
        await g.page.emulateMedia({ reducedMotion: "reduce" })
        await g.page.locator(input).focus()
      })
      yield* g.until(
        (selector) => document.querySelector(selector)!.hasAttribute("data-visible"),
        `${field("input")}__caret`
      )
      const still = yield* Effect.promise(() =>
        g.page.locator(`${field("input")}__caret`).evaluate(
          (caret) =>
            new Promise<number>((resolve) => {
              let changes = 0
              const observer = new MutationObserver(() => changes++)
              observer.observe(caret, { attributes: true, attributeFilter: ["data-visible"] })
              // Two blinks' time: the length of what is checked.
              setTimeout(() => {
                observer.disconnect()
                resolve(caret.hasAttribute("data-visible") ? changes : -1)
              }, 1200)
            })
        )
      )
      assert.strictEqual(still, 0)
      yield* Effect.promise(() => g.page.emulateMedia({ reducedMotion: "no-preference" }))
    })
  )

  it.effect("right to left, the caret follows the value's end on its left", () =>
    Effect.gen(function* () {
      const g = yield* Gallery
      yield* g.open("scroll-fields")
      yield* Effect.promise(() => g.page.locator(`${field("rtl")}__input`).focus())
      yield* g.until(
        (selector) => document.querySelector(selector)!.hasAttribute("data-visible"),
        `${field("rtl")}__caret`
      )
      const c = yield* caretOf(g, "rtl")
      near(c.left, c.end, "at the end of the value", 1.5)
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
      yield* g.until(() => document.activeElement?.tagName === "INPUT")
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
      yield* Effect.promise(() => g.page.emulateMedia({ forcedColors: "active" }))
      yield* g.settle()
      // Safari has no forced colors.
      if (yield* Effect.promise(() => g.page.evaluate(() => matchMedia("(forced-colors: active)").matches))) {
        const edge = yield* g.style(box("small"), ["border-top-width", "border-top-style"], "::after")
        assert.deepStrictEqual([px(edge["border-top-width"]), edge["border-top-style"]], [1, "solid"])
        const colors = yield* g.style(neighbor("finite"), ["color"])
        const value = yield* g.style(selected("finite"), ["color"])
        assert.strictEqual(colors.color, value.color)
        // The caret in the text's color, as the high-contrast diagram draws it.
        yield* Effect.promise(() => g.page.locator(`${field("input")}__input`).focus())
        const caret = yield* g.style(`${field("input")}__caret`, ["background-color"], "::before")
        const text = yield* g.style(`${field("input")}__input`, ["color", "caret-color"])
        assert.strictEqual(caret["background-color"], text.color)
        // Forced colors would color the native caret again; it stays hidden.
        assert.strictEqual(hex(text["caret-color"]), "#00000000")
      }
      yield* Effect.promise(() => g.page.emulateMedia({ forcedColors: "none" }))
    })
  )
})

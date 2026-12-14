// Tooltips: sizes, colour roles, placement and timing.
// https://m3.material.io/components/tooltips/specs and /guidelines; md.comp.plain-tooltip, md.comp.rich-tooltip.
import { assert, layer } from "@effect/vitest"
import { Effect } from "effect"
import { Gallery, hex, px, settleMotion, until } from "./Gallery.ts"

/**
 * Moves the pointer off `trigger` and returns how long its tooltip stays
 * open, in ms of the page's clock from the pointer leaving.
 */
const linger = (g: Gallery["Service"], trigger: string, popup: string) =>
  Effect.promise(async () => {
    await g.page
      .locator(trigger)
      .evaluate((el) =>
        el.addEventListener("pointerleave", (event) => Object.assign(window, { left: event.timeStamp }), { once: true })
      )
    await g.page.mouse.move(5, 5)
    await until(g.page, (selector) => document.querySelector(selector) === null, popup)
    return g.page.evaluate(() => performance.now() - Number(Reflect.get(window, "left")))
  })

/** Checks a linger of 1.5s: the timer, then a frame or two for the page to see it fire. */
const lingers = (ms: number, label: string) => {
  assert.isAtLeast(ms, 1500, label)
  assert.isBelow(ms, 1500 + 500, label)
}

layer(Gallery.layer)("Tooltip conformance", (it) => {
  it.effect("a plain tooltip: 24dp, 4dp and 8dp padding, extra-small corners, inverse surface, body small", () =>
    Effect.gen(function* () {
      const g = yield* Gallery
      yield* g.open("tooltips")
      const single = yield* g.box(`[data-demo="plain-single"]`)
      assert.strictEqual(single.height, 24)
      const s = yield* g.style(`[data-demo="plain-single"]`, [
        "padding-top",
        "padding-left",
        "border-top-left-radius",
        "background-color",
        "color",
        "font-size",
        "line-height"
      ])
      assert.strictEqual(px(s["padding-top"]), 4)
      assert.strictEqual(px(s["padding-left"]), 8)
      assert.strictEqual(px(s["border-top-left-radius"]), 4)
      assert.strictEqual(hex(s["background-color"]), "#322f35")
      assert.strictEqual(hex(s.color), "#f5eff7")
      assert.strictEqual(px(s["font-size"]), 12)
      assert.strictEqual(px(s["line-height"]), 16)
      const multi = yield* g.box(`[data-demo="plain-multi"]`)
      assert.isAtMost(multi.width, 320, "maximum width")
      const max = yield* g.style(`[data-demo="plain-multi"]`, ["max-width"])
      assert.strictEqual(px(max["max-width"]), 320)
    })
  )

  it.effect("a plain tooltip is 40dp wide at least and 56dp tall at most: three lines, then an ellipsis", () =>
    Effect.gen(function* () {
      // md.comp.plain-tooltip.min-width, .max-height
      const g = yield* Gallery
      yield* g.open("tooltips")
      const short = yield* g.box(`[data-demo="plain-short"]`)
      assert.strictEqual(short.width, 40)
      assert.strictEqual(short.height, 24)
      const long = yield* g.box(`[data-demo="plain-long"]`)
      // To 1/100dp: Firefox reports page coordinates in single precision.
      assert.strictEqual(Math.round(long.width * 100) / 100, 320)
      assert.strictEqual(Math.round(long.height * 100) / 100, 56, "three 16dp lines and 4dp padding")
      const s = yield* g.style(`[data-demo="plain-long"]`, ["max-height", "-webkit-line-clamp"])
      assert.strictEqual(px(s["max-height"]), 56)
      assert.strictEqual(s["-webkit-line-clamp"], "3")
      const clipped = yield* Effect.promise(() =>
        g.page.locator(`[data-demo="plain-long"]`).evaluate((node) => node.scrollHeight > node.clientHeight)
      )
      assert.isTrue(clipped, "the text runs past the third line")
    })
  )

  it.effect("a rich tooltip: 312dp, medium corners, surface container, elevation 2", () =>
    Effect.gen(function* () {
      const g = yield* Gallery
      yield* g.open("tooltips")
      const box = yield* g.box(`[data-demo="rich-subhead"]`)
      assert.strictEqual(box.width, 312)
      const s = yield* g.style(`[data-demo="rich-subhead"]`, [
        "border-top-left-radius",
        "background-color",
        "box-shadow",
        "padding-top",
        "padding-left",
        "padding-bottom"
      ])
      assert.strictEqual(px(s["border-top-left-radius"]), 12)
      assert.strictEqual(hex(s["background-color"]), "#f3edf7")
      assert.match(s["box-shadow"], /0px 1px 2px 0px.*0px 2px 6px 2px/)
      assert.strictEqual(px(s["padding-top"]), 12)
      assert.strictEqual(px(s["padding-left"]), 16)
      assert.strictEqual(px(s["padding-bottom"]), 8)
      const subhead = yield* g.style(`[data-demo="rich-subhead"] .md-rich-tooltip__subhead`, [
        "color",
        "font-size",
        "line-height",
        "font-weight"
      ])
      assert.strictEqual(hex(subhead.color), "#49454f")
      assert.strictEqual(px(subhead["font-size"]), 14)
      assert.strictEqual(px(subhead["line-height"]), 20)
      assert.strictEqual(subhead["font-weight"], "500")
      const text = yield* g.style(`[data-demo="rich-subhead"] .md-rich-tooltip__supporting-text`, [
        "color",
        "font-size",
        "line-height"
      ])
      assert.strictEqual(hex(text.color), "#49454f")
      assert.strictEqual(px(text["font-size"]), 14)
      assert.strictEqual(px(text["line-height"]), 20)
      const subheadBox = yield* g.box(`[data-demo="rich-subhead"] .md-rich-tooltip__subhead`)
      const textBox = yield* g.box(`[data-demo="rich-subhead"] .md-rich-tooltip__supporting-text`)
      assert.strictEqual(textBox.y - (subheadBox.y + subheadBox.height), 4, "subhead to text")
    })
  )

  it.effect("rich tooltip actions: 12dp below the text, 4dp from the edge, 8dp from the bottom", () =>
    Effect.gen(function* () {
      const g = yield* Gallery
      yield* g.open("tooltips")
      const tip = yield* g.box(`[data-demo="rich-actions"]`)
      const text = yield* g.box(`[data-demo="rich-actions"] .md-rich-tooltip__supporting-text`)
      const first = yield* g.box(`[data-demo="rich-actions"] .md-button:nth-child(1)`)
      const second = yield* g.box(`[data-demo="rich-actions"] .md-button:nth-child(2)`)
      assert.strictEqual(first.height, 40)
      assert.strictEqual(first.y - (text.y + text.height), 12)
      assert.strictEqual(first.x - tip.x, 4)
      assert.strictEqual(second.x - (first.x + first.width), 8)
      assert.strictEqual(tip.y + tip.height - (first.y + first.height), 8)
      const label = yield* g.style(`[data-demo="rich-actions"] .md-button:nth-child(1)`, ["color", "padding-left"])
      assert.strictEqual(hex(label.color), "#6750a4")
    })
  )

  it.effect("on hover a plain tooltip shows 4dp above its trigger, centred", () =>
    Effect.gen(function* () {
      const g = yield* Gallery
      yield* g.open("tooltips")
      yield* Effect.promise(() => g.page.hover(`[data-demo="tip-bookmark-trigger"]`))
      yield* Effect.promise(() => g.page.locator(`[data-demo="tip-bookmark-popup"][data-open]`).first().waitFor())
      yield* g.settle()
      const trigger = yield* g.box(`[data-demo="tip-bookmark-trigger"]`)
      const tip = yield* g.box(`[data-demo="tip-bookmark-popup"]`)
      assert.strictEqual(Math.round(trigger.y - (tip.y + tip.height)), 4)
      assert.strictEqual(Math.round(tip.x + tip.width / 2), Math.round(trigger.x + trigger.width / 2))
      const text = yield* Effect.promise(() => g.page.textContent(`[data-demo="tip-bookmark-popup"]`))
      assert.strictEqual(text, "Save to favorites")
      const id = yield* Effect.promise(() => g.page.getAttribute(`[data-demo="tip-bookmark-popup"]`, "id"))
      const role = yield* Effect.promise(() => g.page.getAttribute(`[data-demo="tip-bookmark-popup"]`, "role"))
      const described = yield* Effect.promise(() =>
        g.page.getAttribute(`[data-demo="tip-bookmark-trigger"]`, "aria-describedby")
      )
      assert.deepStrictEqual([role, described], ["tooltip", id])
    })
  )

  it.effect("a tooltip lingers 1.5s after the pointer leaves, and the next one replaces it at once", () =>
    Effect.gen(function* () {
      const g = yield* Gallery
      yield* g.open("tooltips")
      const open = (name: string) => g.page.locator(`[data-demo="${name}-popup"][data-open]`)
      const hover = (name: string) =>
        Effect.promise(async () => {
          await g.page.hover(`[data-demo="${name}-trigger"]`)
          await open(name).waitFor()
        })
      yield* hover("tip-bookmark")
      lingers(
        yield* linger(g, `[data-demo="tip-bookmark-trigger"]`, `[data-demo="tip-bookmark-popup"][data-open]`),
        "lingers 1.5s"
      )
      yield* hover("tip-bookmark")
      yield* Effect.promise(async () => {
        await g.page.mouse.move(5, 5)
        await g.page.hover(`[data-demo="tip-share-trigger"]`)
        await open("tip-share").waitFor({ timeout: 300 })
      })
      assert.strictEqual(yield* Effect.promise(() => open("tip-bookmark").count()), 0, "one at a time")
      lingers(
        yield* linger(g, `[data-demo="tip-share-trigger"]`, `[data-demo="tip-share-popup"][data-open]`),
        "the next lingers 1.5s too"
      )
    })
  )

  it.effect("the pointer can rest on a plain tooltip without losing it (WCAG 1.4.13)", () =>
    Effect.gen(function* () {
      const g = yield* Gallery
      yield* g.open("tooltips")
      const popup = g.page.locator(`[data-demo="tip-bookmark-popup"][data-open]`)
      yield* Effect.promise(async () => {
        await g.page.hover(`[data-demo="tip-bookmark-trigger"]`)
        await popup.waitFor()
        await settleMotion(g.page)
        const box = (await popup.boundingBox())!
        await g.page.mouse.move(box.x + box.width / 2, box.y + box.height / 2, { steps: 4 })
        // Past the 1.5s it would linger had the pointer left it, by the page's clock.
        const rested = await g.page.evaluate(() => performance.now())
        await until(g.page, (from) => performance.now() - from > 2000, rested)
      })
      assert.strictEqual(yield* Effect.promise(() => popup.count()), 1)
    })
  )

  it.effect("a rich tooltip shows below its trigger from its start and describes it", () =>
    Effect.gen(function* () {
      const g = yield* Gallery
      yield* g.open("tooltips")
      yield* Effect.promise(() => g.page.hover(`[data-demo="tip-rich-trigger"]`))
      yield* Effect.promise(() => g.page.locator(`[data-demo="tip-rich-popup"][data-open]`).first().waitFor())
      yield* g.settle()
      const trigger = yield* g.box(`[data-demo="tip-rich-trigger"]`)
      const tip = yield* g.box(`[data-demo="tip-rich-popup"]`)
      assert.strictEqual(Math.round(tip.x), Math.round(trigger.x))
      assert.strictEqual(Math.round(tip.y - (trigger.y + trigger.height)), 4)
      const describedBy = yield* Effect.promise(() =>
        g.page.getAttribute(`[data-demo="tip-rich-trigger"]`, "aria-describedby")
      )
      const id = yield* Effect.promise(() => g.page.getAttribute(`[data-demo="tip-rich-popup"]`, "id"))
      assert.strictEqual(describedBy, id)
    })
  )

  it.effect("a persistent rich tooltip opens on press, focuses its first action and closes on Escape", () =>
    Effect.gen(function* () {
      const g = yield* Gallery
      yield* g.open("tooltips")
      yield* Effect.promise(() => g.page.click(`[data-demo="tip-persistent-trigger"]`))
      yield* Effect.promise(() => g.page.locator(`[data-demo="tip-persistent-popup"][data-open]`).first().waitFor())
      const role = yield* Effect.promise(() => g.page.getAttribute(`[data-demo="tip-persistent-popup"]`, "role"))
      assert.strictEqual(role, "dialog")
      yield* g.until(() => document.activeElement?.textContent === "Learn more")
      yield* Effect.promise(() => g.page.keyboard.press("Escape"))
      yield* Effect.promise(() =>
        g.page.locator(`[data-demo="tip-persistent-popup"]`).first().waitFor({ state: "detached" })
      )
    })
  )
})

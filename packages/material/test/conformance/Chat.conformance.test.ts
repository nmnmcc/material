// Chat bubbles, groups, days, typing, composer, Jump to latest and the
// reader's place against spec/extended/chat/specs.md (md.comp.chat,
// spec/extended/tokens).
import { assert, layer } from "@effect/vitest"
import { Effect } from "effect"
import { Gallery, hex, px } from "./Gallery.ts"

const conversation = `[data-demo="conversation"]`
const long = `[data-demo="long"]`
const incoming = `${conversation} .md-chat__group[data-side="incoming"]`
const outgoing = `${conversation} .md-chat__group[data-side="outgoing"]`

type Page = Gallery["Service"]["page"]

/** The box of the message whose text is `text`. */
const message = (page: Page, root: string, text: string) =>
  Effect.promise(async () => {
    const box = await page.locator(`${root} .md-chat__message`, { hasText: text }).boundingBox()
    if (box === null) throw new Error(`no message ${text}`)
    return box
  })

/** The radii of a message, start-start, start-end, end-end, end-start. */
const radii = (page: Page, text: string) =>
  Effect.promise(() =>
    page.locator(`${conversation} .md-chat__message`, { hasText: text }).evaluate((el) => {
      const cs = getComputedStyle(el)
      return [
        cs.borderTopLeftRadius,
        cs.borderTopRightRadius,
        cs.borderBottomRightRadius,
        cs.borderBottomLeftRadius
      ].map((value) => Number.parseFloat(value))
    })
  )

/** How far the long chat's log is read back from its bottom. */
const readBack = (page: Page) =>
  Effect.promise(() => page.locator(`${long} .md-chat__scroller`).evaluate((el) => Math.abs(el.scrollTop)))

layer(Gallery.layer)("Chat conformance", (it) => {
  it.effect("bubbles: 12dp by 16dp, at least 48dp, body large, incoming on surface container high", () =>
    Effect.gen(function* () {
      const g = yield* Gallery
      yield* g.open("chat")
      const bubble = yield* g.style(`${incoming} .md-chat__message`, [
        "padding-top",
        "padding-bottom",
        "padding-left",
        "padding-right",
        "min-height",
        "font-size",
        "line-height",
        "background-color",
        "color"
      ])
      assert.strictEqual(px(bubble["padding-top"]), 12)
      assert.strictEqual(px(bubble["padding-bottom"]), 12)
      assert.strictEqual(px(bubble["padding-left"]), 16)
      assert.strictEqual(px(bubble["padding-right"]), 16)
      assert.strictEqual(px(bubble["min-height"]), 48)
      assert.strictEqual(px(bubble["font-size"]), 16)
      assert.strictEqual(px(bubble["line-height"]), 24)
      assert.strictEqual(hex(bubble["background-color"]), "#ece6f0")
      assert.strictEqual(hex(bubble.color), "#1d1b20")
      const own = yield* g.style(`${outgoing} .md-chat__message`, ["background-color", "color"])
      assert.strictEqual(hex(own["background-color"]), "#6750a4")
      assert.strictEqual(hex(own.color), "#ffffff")
      // The longest message wraps at 80% of the conversation.
      const ride = yield* message(g.page, conversation, "I can drive two people")
      const log = yield* g.box(`${conversation} .md-chat__log`)
      assert.isAtMost(ride.width, (log.width - 32) * 0.8 + 0.5)
      assert.closeTo(log.x + log.width - 16 - (ride.x + ride.width), 0, 0.5)
    })
  )

  it.effect("groups: 20dp corners, 4dp where bubbles join, 2dp apart, 16dp between groups, 40dp avatar 8dp away", () =>
    Effect.gen(function* () {
      const g = yield* Gallery
      yield* g.open("chat")
      // Ali's two messages this morning: joined below, then above.
      assert.deepStrictEqual(yield* radii(g.page, "Meet at the trailhead"), [20, 20, 20, 4])
      assert.deepStrictEqual(yield* radii(g.page, "sun all morning"), [4, 20, 20, 20])
      // Your two: the joined corners on the end side.
      assert.deepStrictEqual(yield* radii(g.page, "8 works for me"), [20, 20, 4, 20])
      assert.deepStrictEqual(yield* radii(g.page, "I can drive two people"), [20, 4, 20, 20])
      const first = yield* message(g.page, conversation, "Meet at the trailhead")
      const second = yield* message(g.page, conversation, "sun all morning")
      assert.closeTo(second.y - (first.y + first.height), 2, 0.5)
      const groups = yield* Effect.promise(() =>
        g.page
          .locator(`${conversation} .md-chat__day`)
          .last()
          .evaluate((day) =>
            [...day.querySelectorAll(":scope > .md-chat__group")].map((group) => {
              const box = group.getBoundingClientRect()
              return { top: box.top, bottom: box.bottom }
            })
          )
      )
      for (let i = 1; i < groups.length; i++) assert.closeTo(groups[i]!.top - groups[i - 1]!.bottom, 16, 0.5)
      const avatar = yield* g.box(`${incoming} .md-chat__avatar`)
      const stack = yield* g.box(`${incoming} .md-chat__stack`)
      assert.strictEqual(avatar.width, 40)
      assert.strictEqual(avatar.height, 40)
      assert.closeTo(stack.x - (avatar.x + avatar.width), 8, 0.5)
    })
  )

  it.effect("days and metadata: label small on surface variant between 1dp outline variant lines", () =>
    Effect.gen(function* () {
      const g = yield* Gallery
      yield* g.open("chat")
      const divider = yield* g.style(`${conversation} .md-chat__day-divider`, ["font-size", "line-height", "color"])
      assert.strictEqual(px(divider["font-size"]), 11)
      assert.strictEqual(px(divider["line-height"]), 16)
      assert.strictEqual(hex(divider.color), "#49454f")
      const line = yield* g.style(
        `${conversation} .md-chat__day-divider`,
        ["border-top-width", "border-top-color"],
        "::before"
      )
      assert.strictEqual(px(line["border-top-width"]), 1)
      assert.strictEqual(hex(line["border-top-color"]), "#cac4d0")
      const meta = yield* g.style(`${conversation} .md-chat__metadata`, ["font-size", "color"])
      assert.strictEqual(px(meta["font-size"]), 11)
      assert.strictEqual(hex(meta.color), "#49454f")
      const failed = yield* g.style(`${conversation} .md-chat__metadata--failed`, ["color"])
      assert.strictEqual(hex(failed.color), "#b3261e")
    })
  )

  it.effect("typing and composer: a 56 by 48dp bubble, a 56dp field with 28dp corners on surface container high", () =>
    Effect.gen(function* () {
      const g = yield* Gallery
      yield* g.open("chat")
      const typing = yield* g.box(`${conversation} .md-chat__typing`)
      assert.strictEqual(typing.width, 56)
      assert.strictEqual(typing.height, 48)
      const field = yield* g.box(`${conversation} .md-chat__field`)
      assert.strictEqual(field.height, 56)
      const look = yield* g.style(`${conversation} .md-chat__field`, ["border-top-left-radius", "background-color"])
      assert.strictEqual(px(look["border-top-left-radius"]), 28)
      assert.strictEqual(hex(look["background-color"]), "#ece6f0")
      // The field grows with the draft, to six lines.
      const input = g.page.locator(`${conversation} .md-chat__input`)
      yield* Effect.promise(() => input.fill("1\n2\n3"))
      yield* g.until(
        () =>
          (document.querySelector(`[data-demo="conversation"] .md-chat__field`)?.getBoundingClientRect().height ?? 0) >
          56
      )
      const grown = yield* g.box(`${conversation} .md-chat__field`)
      assert.strictEqual(grown.height, 3 * 24 + 16 + 16)
      yield* Effect.promise(() => input.fill("1\n2\n3\n4\n5\n6\n7\n8"))
      yield* g.frames(2)
      const capped = yield* g.box(`${conversation} .md-chat__field`)
      assert.strictEqual(capped.height, 6 * 24 + 16 + 16)
    })
  )

  it.effect("jump to latest: shows past 56dp read back, 16dp above the bottom, and brings the latest back", () =>
    Effect.gen(function* () {
      const g = yield* Gallery
      yield* g.open("chat")
      const chat = g.page.locator(`${long} .md-chat`)
      assert.strictEqual(yield* readBack(g.page), 0)
      assert.isNull(yield* Effect.promise(() => chat.getAttribute("data-away")))
      yield* Effect.promise(() =>
        g.page.locator(`${long} .md-chat__scroller`).evaluate((el) => {
          el.style.scrollBehavior = "auto"
          el.scrollTop = -40
        })
      )
      yield* g.frames(2)
      assert.isNull(yield* Effect.promise(() => chat.getAttribute("data-away")))
      yield* Effect.promise(() =>
        g.page.locator(`${long} .md-chat__scroller`).evaluate((el) => {
          el.scrollTop = -400
          el.style.scrollBehavior = ""
        })
      )
      yield* g.until(() => document.querySelector(`[data-demo="long"] .md-chat[data-away]`) !== null)
      yield* g.settle(`${long} .md-chat__jump`)
      const jump = yield* g.style(`${long} .md-chat__jump`, ["opacity", "scale", "visibility"])
      assert.strictEqual(Number(jump.opacity), 1)
      assert.strictEqual(jump.visibility, "visible")
      const fab = yield* g.box(`${long} .md-chat__jump .md-fab`)
      const viewport = yield* g.box(`${long} .md-chat__viewport`)
      assert.strictEqual(fab.height, 56)
      assert.closeTo(viewport.y + viewport.height - (fab.y + fab.height), 16, 0.5)
      assert.closeTo(fab.x + fab.width / 2, viewport.x + viewport.width / 2, 0.5)
      yield* Effect.promise(() => g.page.locator(`${long} .md-chat__jump .md-fab`).click())
      yield* g.until(() => document.querySelector(`[data-demo="long"] .md-chat[data-away]`) === null)
      yield* g.until(
        () => Math.abs(document.querySelector(`[data-demo="long"] .md-chat__scroller`)?.scrollTop ?? 1) < 1
      )
      const hidden = yield* g.box(`${long} .md-chat__jump`)
      assert.isAbove(hidden.height, 0)
      assert.strictEqual(
        yield* Effect.promise(() => g.page.locator(`${long} .md-chat__jump`).getAttribute("inert")),
        ""
      )
    })
  )

  it.effect("reading back: a reply keeps what is read in place; at the bottom, it and your own come into view", () =>
    Effect.gen(function* () {
      const g = yield* Gallery
      yield* g.open("chat")
      const scroller = g.page.locator(`${long} .md-chat__scroller`)
      const receive = g.page.locator(`[data-demo="receive"] button`)
      const count = () => g.page.locator(`${long} .md-chat__message`).count()
      yield* Effect.promise(() =>
        scroller.evaluate((el) => {
          el.style.scrollBehavior = "auto"
          el.scrollTop = -300
        })
      )
      yield* g.frames(2)
      const before = yield* message(g.page, long, "Message 20")
      const n = yield* Effect.promise(count)
      yield* Effect.promise(() => receive.click())
      yield* g.until(
        (expected) => document.querySelectorAll(`[data-demo="long"] .md-chat__message`).length === expected,
        n + 1
      )
      yield* g.frames(2)
      const after = yield* message(g.page, long, "Message 20")
      assert.closeTo(after.y, before.y, 1)
      // At the latest message, the next reply comes into view.
      yield* Effect.promise(() => scroller.evaluate((el) => (el.scrollTop = 0)))
      yield* g.frames(2)
      yield* Effect.promise(() => receive.click())
      yield* g.until(
        (expected) => document.querySelectorAll(`[data-demo="long"] .md-chat__message`).length === expected,
        n + 2
      )
      yield* g.frames(2)
      assert.isBelow(yield* readBack(g.page), 1)
      // Sending your own brings the latest into view from anywhere.
      yield* Effect.promise(() => scroller.evaluate((el) => (el.scrollTop = -300)))
      yield* g.frames(2)
      const input = g.page.locator(`${long} .md-chat__input`)
      yield* Effect.promise(() => input.fill("On my way"))
      yield* Effect.promise(() => input.press("Enter"))
      yield* Effect.promise(() => g.page.locator(`${long} .md-chat__message`, { hasText: "On my way" }).waitFor())
      yield* g.until(
        () => Math.abs(document.querySelector(`[data-demo="long"] .md-chat__scroller`)?.scrollTop ?? 1) < 1
      )
      // The log's 16dp padding stays below the latest group.
      const end = yield* g.box(`${long} .md-chat__end`)
      const box = yield* g.box(`${long} .md-chat__scroller`)
      assert.closeTo(box.y + box.height - end.y, 16, 1)
    })
  )

  it.effect("dark: bubbles and field take their dark roles", () =>
    Effect.gen(function* () {
      const g = yield* Gallery
      yield* g.open("chat", { colorScheme: "dark" })
      const own = yield* g.style(`${outgoing} .md-chat__message`, ["background-color", "color"])
      assert.strictEqual(hex(own["background-color"]), "#d0bcff")
      assert.strictEqual(hex(own.color), "#381e72")
      const other = yield* g.style(`${incoming} .md-chat__message`, ["background-color", "color"])
      assert.strictEqual(hex(other["background-color"]), "#2b2930")
      assert.strictEqual(hex(other.color), "#e6e0e9")
      const field = yield* g.style(`${conversation} .md-chat__field`, ["background-color"])
      assert.strictEqual(hex(field["background-color"]), "#2b2930")
    })
  )
})

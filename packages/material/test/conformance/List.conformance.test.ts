// Lists: sizes, type, color, shape and states against
// https://m3.material.io/components/lists/specs (md.comp.list).
import { assert, layer } from "@effect/vitest"
import { Effect } from "effect"
import { Gallery, hex, px } from "./Gallery.ts"

const item = (demo: string) => `[data-demo="${demo}"]`

// tertiary container #ffd8e4 under on-tertiary-container #633b48 at 16%
const mix = (a: number, b: number) => Math.round(a * 0.84 + b * 0.16)

layer(Gallery.layer)("List conformance", (it) => {
  it.effect("Expressive item: padding 10/16, gap 12, extra small corners, type and colors", () =>
    Effect.gen(function* () {
      const g = yield* Gallery
      yield* g.open("lists")
      const enabled = item("item-enabled")
      const box = yield* g.box(enabled)
      assert.strictEqual(box.height, 80, "overline, headline and supporting text: 10 + 60 + 10")
      const s = yield* g.style(enabled, [
        "padding-top",
        "padding-right",
        "padding-bottom",
        "padding-left",
        "column-gap",
        "min-height",
        "border-top-left-radius",
        "background-color"
      ])
      assert.deepStrictEqual(
        [s["padding-top"], s["padding-right"], s["padding-bottom"], s["padding-left"]].map(px),
        [10, 16, 10, 16]
      )
      assert.strictEqual(px(s["column-gap"]), 12)
      assert.strictEqual(px(s["min-height"]), 48)
      assert.strictEqual(px(s["border-top-left-radius"]), 4)
      assert.strictEqual(hex(s["background-color"]), "#00000000")
      const icon = yield* g.box(`${enabled} .md-list-item__leading .md-icon`)
      assert.strictEqual(icon.width, 20)
      const leading = yield* g.style(`${enabled} .md-list-item__leading`, ["color"])
      assert.strictEqual(hex(leading.color), "#49454f")
      const overline = yield* g.style(`${enabled} .md-list-item__overline`, [
        "font-size",
        "line-height",
        "font-weight",
        "color"
      ])
      assert.deepStrictEqual(
        [px(overline["font-size"]), px(overline["line-height"]), overline["font-weight"]],
        [11, 16, "500"]
      )
      assert.strictEqual(hex(overline.color), "#49454f")
      const headline = yield* g.style(`${enabled} .md-list-item__headline`, ["font-size", "line-height", "color"])
      assert.deepStrictEqual([px(headline["font-size"]), px(headline["line-height"])], [16, 24])
      assert.strictEqual(hex(headline.color), "#1d1b20")
      const supporting = yield* g.style(`${enabled} .md-list-item__supporting-text`, [
        "font-size",
        "line-height",
        "color"
      ])
      assert.deepStrictEqual([px(supporting["font-size"]), px(supporting["line-height"])], [14, 20])
      assert.strictEqual(hex(supporting.color), "#49454f")
      const trailingText = yield* g.style(`${enabled} .md-list-item__trailing-text`, [
        "font-size",
        "font-weight",
        "color"
      ])
      assert.deepStrictEqual([px(trailingText["font-size"]), trailingText["font-weight"]], [11, "500"])
      assert.strictEqual(hex(trailingText.color), "#49454f")
      const trailingIcon = yield* g.style(`${enabled} .md-list-item__trailing .md-icon`, ["color", "font-size"])
      assert.strictEqual(hex(trailingIcon.color), "#49454f")
      assert.strictEqual(px(trailingIcon["font-size"]), 20)
      const trailing = yield* g.box(`${enabled} .md-list-item__trailing`)
      assert.strictEqual(box.x + box.width - (trailing.x + trailing.width), 16)
    })
  )

  it.effect("one line rows are 52dp: 10 + 32 + 10", () =>
    Effect.gen(function* () {
      const g = yield* Gallery
      yield* g.open("lists")
      const row = yield* g.box(`${item("interactive")} .md-list-item`)
      assert.strictEqual(row.height, 52)
    })
  )

  it.effect("selected, disabled and dragged", () =>
    Effect.gen(function* () {
      const g = yield* Gallery
      yield* g.open("lists")
      const selected = yield* g.style(item("item-selected"), ["background-color", "border-top-left-radius"])
      assert.strictEqual(hex(selected["background-color"]), "#e8def8")
      assert.strictEqual(px(selected["border-top-left-radius"]), 16)
      for (const part of ["overline", "headline", "supporting-text", "trailing-text"]) {
        const s = yield* g.style(`${item("item-selected")} .md-list-item__${part}`, ["color"])
        assert.strictEqual(hex(s.color), "#4a4458", `selected ${part}`)
      }
      for (const part of ["leading", "content", "trailing"]) {
        const s = yield* g.style(`${item("item-disabled")} .md-list-item__${part}`, ["opacity"])
        assert.strictEqual(s.opacity, "0.38", `disabled ${part}`)
      }
      const disabledSupporting = yield* g.style(`${item("item-disabled")} .md-list-item__supporting-text`, ["color"])
      assert.strictEqual(hex(disabledSupporting.color), "#1d1b20", "disabled supporting text is on surface")
      const disabledSelected = yield* g.style(item("item-disabled-selected"), ["background-color"])
      assert.strictEqual(hex(disabledSelected["background-color"]), "#1d1b201a")
      const dragged = yield* g.style(item("item-dragged"), ["background-color", "border-top-left-radius", "box-shadow"])
      const expected = `#${[mix(0xff, 0x63), mix(0xd8, 0x3b), mix(0xe4, 0x48)].map((n) => n.toString(16).padStart(2, "0")).join("")}`
      const got = hex(dragged["background-color"])
      for (let i = 1; i < 7; i += 2) {
        assert.isAtMost(
          Math.abs(Number.parseInt(got.slice(i, i + 2), 16) - Number.parseInt(expected.slice(i, i + 2), 16)),
          1
        )
      }
      assert.strictEqual(px(dragged["border-top-left-radius"]), 16)
      assert.notStrictEqual(dragged["box-shadow"], "none")
      const draggedHeadline = yield* g.style(`${item("item-dragged")} .md-list-item__headline`, ["color"])
      assert.strictEqual(hex(draggedHeadline.color), "#633b48")
    })
  )

  it.effect("segmented: 2dp gaps, large corners, surface rows", () =>
    Effect.gen(function* () {
      const g = yield* Gallery
      yield* g.open("lists")
      const list = yield* g.style(item("segmented"), ["row-gap", "border-top-left-radius", "overflow"])
      assert.strictEqual(px(list["row-gap"]), 2)
      assert.strictEqual(px(list["border-top-left-radius"]), 16)
      assert.strictEqual(list.overflow, "hidden")
      const row = yield* g.style(`${item("segmented")} .md-list-item:not([aria-selected="true"])`, ["background-color"])
      assert.strictEqual(hex(row["background-color"]), "#fef7ff")
    })
  )

  it.effect("leading image 56, video 114 × 64 or 100 × 56, small corners and an outline variant stroke", () =>
    Effect.gen(function* () {
      const g = yield* Gallery
      yield* g.open("lists")
      const image = yield* g.box(`${item("item-image")} .md-list-image`)
      assert.deepStrictEqual([image.width, image.height], [56, 56])
      const video = yield* g.box(`${item("item-video")} .md-list-video`)
      assert.deepStrictEqual([video.width, video.height], [114, 64])
      const small = yield* g.box(`${item("item-video-small")} .md-list-video`)
      assert.deepStrictEqual([small.width, small.height], [100, 56])
      const s = yield* g.style(`${item("item-image")} .md-list-image`, ["border-top-left-radius", "background-color"])
      assert.strictEqual(px(s["border-top-left-radius"]), 8)
      assert.strictEqual(hex(s["background-color"]), "#ece6f0")
      const stroke = yield* g.style(
        `${item("item-image")} .md-list-image`,
        ["border-top-color", "border-top-width"],
        "::after"
      )
      assert.strictEqual(hex(stroke["border-top-color"]), "#cac4d0")
      assert.strictEqual(px(stroke["border-top-width"]), 1)
    })
  )

  it.effect("baseline heights by lines, density and leading element", () =>
    Effect.gen(function* () {
      const g = yield* Gallery
      yield* g.open("lists")
      const padding = { 0: [8, 8, 12], 2: [4, 4, 8], 4: [0, 0, 4] } as const
      const heights = { 0: [56, 72, 88], 2: [48, 64, 80], 4: [40, 56, 72] } as const
      for (const density of [0, 2, 4] as const) {
        for (const lines of [1, 2, 3] as const) {
          const pad = padding[density][lines - 1]!
          const icon = yield* g.box(item(`baseline-${density}-${lines}-icon`))
          // Three line rows here carry an overline and two lines of supporting text: 16 + 24 + 40.
          const expected = lines === 3 ? Math.max(heights[density][2], 2 * pad + 80) : heights[density][lines - 1]!
          assert.strictEqual(icon.height, expected, `density -${density}, ${lines} line, icon`)
          const image = yield* g.box(item(`baseline-${density}-${lines}-image`))
          assert.strictEqual(
            image.height,
            Math.max(heights[density][lines - 1]!, 2 * pad + 56),
            `density -${density}, ${lines} line, image`
          )
          const video = yield* g.box(item(`baseline-${density}-${lines}-video`))
          assert.strictEqual(video.height, 2 * padding[density][2] + 64, `density -${density}, ${lines} line, video`)
        }
      }
      const s = yield* g.style(item("baseline-0-1-icon"), [
        "column-gap",
        "padding-left",
        "padding-right",
        "border-top-left-radius"
      ])
      assert.strictEqual(px(s["column-gap"]), 16)
      assert.strictEqual(px(s["padding-left"]), 16)
      assert.strictEqual(px(s["padding-right"]), 16)
      assert.strictEqual(px(s["border-top-left-radius"]), 0)
      const block = yield* g.style(item("baseline-0-1"), ["padding-top", "padding-bottom"])
      assert.deepStrictEqual([px(block["padding-top"]), px(block["padding-bottom"])], [8, 8])
      const flush = yield* g.style(item("baseline-0-1-video"), ["padding-left"])
      assert.strictEqual(px(flush["padding-left"]), 0, "a leading video sits against the edge")
      const icon = yield* g.box(`${item("baseline-0-1-icon")} .md-list-item__leading .md-icon`)
      assert.strictEqual(icon.width, 24)
      const monogram = yield* g.style(`${item("baseline-0-1-monogram")} .md-list-monogram`, [
        "background-color",
        "color",
        "width",
        "font-size",
        "font-weight"
      ])
      assert.strictEqual(hex(monogram["background-color"]), "#eaddff")
      assert.strictEqual(hex(monogram.color), "#4f378b")
      assert.strictEqual(px(monogram.width), 40)
      assert.strictEqual(px(monogram["font-size"]), 16)
      const trailing = yield* g.style(`${item("baseline-0-1-monogram")} .md-list-item__trailing-text`, [
        "font-size",
        "line-height"
      ])
      assert.deepStrictEqual([px(trailing["font-size"]), px(trailing["line-height"])], [11, 16])
      const list = yield* g.style(item("baseline-0-1"), ["background-color"])
      assert.strictEqual(hex(list["background-color"]), "#fef7ff")
      // Three line rows align their leading and trailing elements to the top.
      const row = yield* g.box(item("baseline-0-3-icon"))
      const lead = yield* g.box(`${item("baseline-0-3-icon")} .md-list-item__leading`)
      assert.strictEqual(lead.y - row.y, 12)
    })
  )

  it.effect("dividers: middle-inset in Expressive lists, full width in baseline ones", () =>
    Effect.gen(function* () {
      const g = yield* Gallery
      yield* g.open("lists")
      const expressive = yield* g.style(
        `${item("dividers")} > li:first-child`,
        ["left", "right", "height", "background-color"],
        "::after"
      )
      assert.deepStrictEqual([px(expressive.left), px(expressive.right), px(expressive.height)], [16, 16, 1])
      assert.strictEqual(hex(expressive["background-color"]), "#cac4d0")
      const baseline = yield* g.style(`${item("baseline-0-1")} > li:first-child`, ["left", "right"], "::after")
      assert.deepStrictEqual([px(baseline.left), px(baseline.right)], [0, 0])
    })
  )

  it.effect("roving focus: one tab stop, arrows move and skip disabled rows", () =>
    Effect.gen(function* () {
      const g = yield* Gallery
      yield* g.open("lists")
      const focused = () => Effect.promise(() => g.page.evaluate(() => document.activeElement?.textContent ?? ""))
      yield* Effect.promise(() =>
        g.page
          .locator(`${item("interactive")} button`)
          .first()
          .focus()
      )
      assert.include(yield* focused(), "Inbox")
      const stops = yield* Effect.promise(() => g.page.locator(`${item("interactive")} [tabindex="0"]`).count())
      assert.strictEqual(stops, 1)
      yield* Effect.promise(() => g.page.keyboard.press("ArrowDown"))
      assert.include(yield* focused(), "Starred")
      yield* Effect.promise(() => g.page.keyboard.press("End"))
      assert.include(yield* focused(), "Sent", "End skips the disabled last row")
      yield* Effect.promise(() => g.page.keyboard.press("ArrowDown"))
      assert.include(yield* focused(), "Inbox", "Down wraps")
      yield* Effect.promise(() => g.page.keyboard.press("ArrowLeft"))
      assert.include(yield* focused(), "Sent", "Left goes back")
      yield* Effect.promise(() => g.page.keyboard.press("Home"))
      assert.include(yield* focused(), "Inbox")
      // Focus shows the large corners and a focus indicator 3dp inside the row.
      yield* Effect.promise(() => g.page.keyboard.press("ArrowDown"))
      const s = yield* g.style(`${item("interactive")} button:focus`, [
        "border-top-left-radius",
        "outline-offset",
        "outline-width"
      ])
      assert.strictEqual(px(s["border-top-left-radius"]), 16)
      assert.strictEqual(px(s["outline-offset"]), -3)
      yield* Effect.promise(() => g.page.keyboard.press("Enter"))
      const said = yield* Effect.promise(() => g.page.getByText("Pressed: starred").count())
      assert.strictEqual(said, 1)
    })
  )

  it.effect("listbox selection by click and keys", () =>
    Effect.gen(function* () {
      const g = yield* Gallery
      yield* g.open("lists")
      const selected = (demo: string) =>
        Effect.promise(() =>
          g.page
            .locator(`${item(demo)} [aria-selected="true"]`)
            .evaluateAll((els) => els.map((el) => el.querySelector(".md-list-item__headline")?.textContent))
        )
      yield* Effect.promise(() =>
        g.page
          .locator(`${item("segmented")} [role="option"]`)
          .first()
          .click()
      )
      assert.deepStrictEqual(yield* selected("segmented"), ["Apple"])
      yield* Effect.promise(() => g.page.keyboard.press("ArrowDown"))
      yield* Effect.promise(() => g.page.keyboard.press(" "))
      assert.deepStrictEqual(yield* selected("segmented"), ["Banana"])
      const multiple = g.page.locator(`${item("multiple")} [role="option"]`)
      yield* Effect.promise(() => multiple.first().focus())
      yield* Effect.promise(() => g.page.keyboard.press("Shift+ArrowDown"))
      const after = yield* selected("multiple")
      assert.strictEqual(after.length, 2)
      yield* Effect.promise(() => g.page.keyboard.press("ControlOrMeta+a"))
      assert.strictEqual((yield* selected("multiple")).length, 4, "all enabled rows")
      const multiselectable = yield* Effect.promise(() =>
        g.page.locator(item("multiple")).getAttribute("aria-multiselectable")
      )
      assert.strictEqual(multiselectable, "true")
    })
  )

  it.effect("accordion rows expand their panels", () =>
    Effect.gen(function* () {
      const g = yield* Gallery
      yield* g.open("lists")
      const trigger = g.page.locator(`${item("accordion")} button`, { hasText: "Privacy" })
      assert.strictEqual(yield* Effect.promise(() => trigger.getAttribute("aria-expanded")), "false")
      yield* Effect.promise(() => trigger.click())
      assert.strictEqual(yield* Effect.promise(() => trigger.getAttribute("aria-expanded")), "true")
      yield* Effect.promise(() => g.page.getByText("Privacy option one").waitFor({ state: "visible" }))
      const heading = yield* Effect.promise(() => trigger.evaluate((el) => el.parentElement?.tagName))
      assert.strictEqual(heading, "H3")
      const indicator = yield* g.box(`${item("accordion")} .md-list-item__expand`)
      assert.deepStrictEqual([indicator.width, indicator.height], [32, 32])
    })
  )

  it.effect("swipe reveals the actions 150dp in, and Escape closes them", () =>
    Effect.gen(function* () {
      const g = yield* Gallery
      yield* g.open("lists")
      const row = g.page.locator(`${item("swipe")} .md-list-swipe`).first()
      yield* Effect.promise(() => row.scrollIntoViewIfNeeded())
      const box = yield* Effect.promise(async () => (await row.boundingBox())!)
      const y = box.y + box.height / 2
      yield* Effect.promise(async () => {
        await g.page.mouse.move(box.x + box.width - 20, y)
        await g.page.mouse.down()
        for (let i = 1; i <= 8; i++) await g.page.mouse.move(box.x + box.width - 20 - i * 10, y)
        await g.page.mouse.up()
      })
      yield* Effect.promise(() => g.page.locator(`${item("swipe")} .md-list-swipe[data-revealed]`).waitFor())
      yield* Effect.promise(() => g.page.waitForTimeout(100))
      const actions = yield* g.box(`${item("swipe")} .md-list-swipe[data-revealed] .md-list-swipe__actions`)
      assert.strictEqual(actions.width, 148)
      const foreground = yield* g.box(`${item("swipe")} .md-list-swipe[data-revealed] .md-list-swipe__item`)
      assert.strictEqual(box.x - foreground.x, 150)
      const button = yield* g.box(`${item("swipe")} .md-list-swipe[data-revealed] .md-list-swipe__action-container`)
      assert.deepStrictEqual([button.width, button.height], [40, 40])
      const primary = yield* g.style(
        `${item("swipe")} .md-list-swipe__action--primary .md-list-swipe__action-container`,
        ["background-color"]
      )
      assert.strictEqual(hex(primary["background-color"]), "#6750a4")
      const tonal = yield* g.style(`${item("swipe")} .md-list-swipe__action--tonal .md-list-swipe__action-container`, [
        "background-color"
      ])
      assert.strictEqual(hex(tonal["background-color"]), "#e8def8")
      yield* Effect.promise(() =>
        g.page
          .locator(`${item("swipe")} .md-list-swipe__action--primary`)
          .first()
          .focus()
      )
      yield* Effect.promise(() => g.page.keyboard.press("Escape"))
      const open = yield* Effect.promise(() => g.page.locator(`${item("swipe")} .md-list-swipe[data-revealed]`).count())
      assert.strictEqual(open, 0)
      // A closed row's actions have no width: run the primary one from the keyboard.
      yield* Effect.promise(() =>
        g.page
          .locator(`${item("swipe")} .md-list-swipe__action--primary`)
          .first()
          .press("Enter")
      )
      const said = yield* Effect.promise(() => g.page.getByText("Last: archive Lunch?").count())
      assert.strictEqual(said, 1)
    })
  )

  it.effect("dragging a row lifts it in tertiary container and reorders the list", () =>
    Effect.gen(function* () {
      const g = yield* Gallery
      yield* g.open("lists")
      const rows = g.page.locator(`[data-demo="sortable"] li`)
      const first = `[data-demo="sortable"] li:first-child > .md-list-item`
      yield* Effect.promise(() => rows.first().scrollIntoViewIfNeeded())
      const box = (yield* Effect.promise(() => rows.first().boundingBox()))!
      yield* Effect.promise(() => g.page.mouse.move(box.x + 100, box.y + box.height / 2))
      yield* Effect.promise(() => g.page.mouse.down())
      yield* Effect.promise(() => g.page.mouse.move(box.x + 100, box.y + box.height * 1.6, { steps: 6 }))
      const lifted = yield* g.style(first, ["translate", "box-shadow", "border-top-left-radius"])
      assert.notStrictEqual(lifted.translate, "none", "the row follows the pointer")
      assert.notStrictEqual(lifted["box-shadow"], "none")
      assert.strictEqual(px(lifted["border-top-left-radius"]), 16)
      yield* Effect.promise(() => g.page.mouse.up())
      yield* Effect.promise(() => g.page.waitForTimeout(100))
      assert.include(yield* Effect.promise(() => rows.nth(1).innerText()), "Water the plants")
    })
  )

  it.effect("arrow keys move through every action of multi-action rows", () =>
    Effect.gen(function* () {
      const g = yield* Gallery
      yield* g.open("lists")
      const list = `[data-demo="multi-action"]`
      const focused = () =>
        Effect.promise(() => g.page.evaluate(() => document.activeElement?.getAttribute("aria-label") ?? ""))
      yield* Effect.promise(() => g.page.locator(`${list} button`).first().focus())
      const stops = yield* Effect.promise(() => g.page.locator(`${list} button[tabindex="0"]`).count())
      assert.strictEqual(stops, 1)
      for (const [key, name] of [
        ["ArrowRight", "More options for Focus"],
        ["ArrowDown", "Commute"],
        ["ArrowDown", "More options for Commute"],
        ["ArrowDown", "Focus"],
        ["ArrowUp", "More options for Commute"]
      ] as const) {
        yield* Effect.promise(() => g.page.keyboard.press(key))
        assert.strictEqual(yield* focused(), name, key)
      }
    })
  )
})

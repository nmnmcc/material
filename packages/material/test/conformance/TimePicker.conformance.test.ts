// Time picker sizes, colors and type (md.comp.time-pickers), measured against
// https://m3.material.io/components/time-pickers/specs
import { assert, layer } from "@effect/vitest"
import { Effect } from "effect"
import { Gallery, hex, px, settleMotion, until } from "./Gallery.ts"

/** A box in whole pixels: Firefox lays out in fractions of one. */
const box = (g: Gallery["Service"], selector: string) =>
  Effect.map(g.box(selector), (b) => {
    const round = Math.round
    return { x: round(b.x), y: round(b.y), width: round(b.width), height: round(b.height) }
  })

const near = (actual: number, expected: number, label: string) =>
  assert.isTrue(Math.abs(actual - expected) < 0.6, `${label}: ${actual} ≠ ${expected}`)

/** The centre of the label reading `text` on the face, from the dial's corner. */
const labelCentre = (g: Gallery["Service"], picker: string, text: string) =>
  Effect.promise(() =>
    g.page.locator(`${picker} .md-time-picker__dial`).evaluate((dial, wanted) => {
      const d = dial.getBoundingClientRect()
      const label = [
        ...dial.querySelectorAll(":scope > .md-time-picker__labels > [data-active] > .md-time-picker__label")
      ].find((el) => el.textContent === wanted)!
      const r = label.getBoundingClientRect()
      return { x: r.x + r.width / 2 - d.x, y: r.y + r.height / 2 - d.y, width: r.width }
    }, text)
  )

layer(Gallery.layer)("TimePicker conformance", (it) => {
  it.effect("the vertical 12-hour dial picker", () =>
    Effect.gen(function* () {
      const g = yield* Gallery
      yield* g.open("time-pickers")
      const picker = `[data-demo="dial-12h"] .md-time-picker`
      const surface = yield* box(g, picker)
      assert.deepStrictEqual([surface.width, surface.height], [304, 472])
      const s = yield* g.style(picker, ["border-top-left-radius", "background-color"])
      assert.strictEqual(px(s["border-top-left-radius"]), 28)
      assert.strictEqual(hex(s["background-color"]), "#f3edf7")

      const hour = `${picker} .md-time-picker__box[aria-checked="true"]`
      const hourBox = yield* box(g, hour)
      assert.deepStrictEqual([hourBox.width, hourBox.height], [100, 120])
      assert.deepStrictEqual([hourBox.x - surface.x, hourBox.y - surface.y], [12, 12])
      const hs = yield* g.style(hour, [
        "background-color",
        "color",
        "box-shadow",
        "font-size",
        "font-weight",
        "border-top-left-radius"
      ])
      assert.strictEqual(hex(hs["background-color"]), "#ffffff")
      assert.strictEqual(hex(hs.color), "#6750a4")
      assert.match(hs["box-shadow"], /(rgb\(103, 80, 164\).*0px 0px 0px 2px inset|inset 0px 0px 0px 2px)/)
      assert.strictEqual(px(hs["font-size"]), 57)
      assert.strictEqual(hs["font-weight"], "500")
      assert.strictEqual(px(hs["border-top-left-radius"]), 16)
      const minute = yield* g.style(`${picker} .md-time-picker__box[aria-checked="false"]`, ["color"])
      assert.strictEqual(hex(minute.color), "#1d1b20")
      const separator = yield* box(g, `${picker} .md-time-picker__separator`)
      assert.strictEqual(separator.width, 16)

      const am = `${picker} .md-time-picker__period-button[aria-checked="true"]`
      const amBox = yield* box(g, am)
      assert.deepStrictEqual([amBox.width, amBox.height, amBox.x - surface.x], [56, 56, 236])
      const as = yield* g.style(am, ["background-color", "color", "border-top-left-radius", "font-size"])
      assert.strictEqual(hex(as["background-color"]), "#eaddff")
      assert.strictEqual(hex(as.color), "#4f378b")
      assert.strictEqual(px(as["border-top-left-radius"]), 16)
      assert.strictEqual(px(as["font-size"]), 16)
      const pm = `${picker} .md-time-picker__period-button[aria-checked="false"]`
      const pmBox = yield* box(g, pm)
      assert.strictEqual(pmBox.y - amBox.y, 64)
      const ps = yield* g.style(pm, ["background-color", "color", "border-top-left-radius"])
      assert.strictEqual(hex(ps["background-color"]), "#ffffff")
      assert.strictEqual(hex(ps.color), "#49454f")
      assert.strictEqual(px(ps["border-top-left-radius"]), 28)

      const dial = `${picker} .md-time-picker__dial`
      const dialBox = yield* box(g, dial)
      assert.deepStrictEqual([dialBox.width, dialBox.height], [256, 256])
      assert.deepStrictEqual([dialBox.x - surface.x, dialBox.y - surface.y], [24, 144])
      const ds = yield* g.style(dial, ["background-color"])
      assert.strictEqual(hex(ds["background-color"]), "#ffffff")
      const twelve = yield* labelCentre(g, picker, "12")
      near(twelve.x, 128, "12 x")
      near(twelve.y, 26, "12 y")
      assert.strictEqual(twelve.width, 48)
      const label = yield* g.style(`${dial} .md-time-picker__label`, ["font-size", "color"])
      assert.strictEqual(px(label["font-size"]), 16)
      assert.strictEqual(hex(label.color), "#1d1b20")
      const selector = yield* g.style(`${dial} .md-time-picker__selector`, ["background-color", "width"])
      assert.strictEqual(hex(selector["background-color"]), "#6750a4")
      assert.strictEqual(px(selector.width), 48)
      const line = yield* g.style(`${dial} .md-time-picker__hand-line`, ["width", "height"])
      assert.deepStrictEqual([px(line.width), px(line.height)], [2, 102])
      const centre = yield* g.style(`${dial} .md-time-picker__center`, ["width", "height"])
      assert.deepStrictEqual([px(centre.width), px(centre.height)], [8, 8])

      const actions = yield* box(g, `${picker} .md-time-picker__actions`)
      assert.deepStrictEqual([actions.height, actions.y - surface.y], [48, 412])
      const toggle = yield* box(g, `${picker} .md-time-picker__icon-button`)
      assert.strictEqual(toggle.x - surface.x, 16)
      const ok = yield* box(g, `${picker} .md-time-picker__action-group .md-button:last-child`)
      assert.strictEqual(surface.x + 304 - (ok.x + ok.width), 12)
    })
  )

  it.effect("the 24-hour dial has wider fields and an inner ring", () =>
    Effect.gen(function* () {
      const g = yield* Gallery
      yield* g.open("time-pickers")
      const picker = `[data-demo="dial-24h"] .md-time-picker`
      const surface = yield* box(g, picker)
      assert.deepStrictEqual([surface.width, surface.height], [304, 472])
      const dims = yield* box(g, `${picker} .md-time-picker__box`)
      assert.deepStrictEqual([dims.width, dims.height, dims.x - surface.x], [132, 120, 12])
      const zero = yield* labelCentre(g, picker, "00")
      // Compose's 69dp inner ring.
      near(zero.y, 59, "00 y")
      const line = yield* g.style(`${picker} .md-time-picker__hand-line`, ["height"])
      assert.strictEqual(px(line.height), 69)
    })
  )

  it.effect("the horizontal dial pickers", () =>
    Effect.gen(function* () {
      const g = yield* Gallery
      yield* g.open("time-pickers")
      for (const id of ["dial-12h-horizontal", "dial-24h-horizontal"]) {
        const picker = `[data-demo="${id}"] .md-time-picker`
        const surface = yield* box(g, picker)
        near(surface.width, 572, `${id} width`)
        near(surface.height, 364, `${id} height`)
        const dial = yield* box(g, `${picker} .md-time-picker__dial`)
        assert.deepStrictEqual([dial.x - surface.x, dial.y - surface.y], [292, 24], `${id} dial`)
        const boxes = yield* box(g, `${picker} .md-time-picker__boxes`)
        assert.strictEqual(boxes.width, 216, `${id} boxes`)
      }
      const half = yield* box(g, `[data-demo="dial-12h-horizontal"] .md-time-picker__period-button`)
      assert.deepStrictEqual([half.width, half.height], [100, 56])
    })
  )

  it.effect("the scroll pickers, and the way to typing and back", () =>
    Effect.gen(function* () {
      const g = yield* Gallery
      yield* g.open("time-pickers")
      const picker = `[data-demo="scroll-12h"] .md-time-picker`
      const surface = yield* box(g, picker)
      assert.deepStrictEqual([surface.width, surface.height], [304, 200])
      const field = yield* box(g, `${picker} .md-scroll-field`)
      assert.deepStrictEqual([field.width, field.height, field.x - surface.x, field.y - surface.y], [100, 120, 12, 12])
      yield* Effect.promise(() => g.page.locator(`${picker} [aria-label="Switch to text input mode"]`).click())
      yield* Effect.promise(() => g.page.locator(`${picker} [aria-label="Switch to scrolling"]`).click())
      const back = yield* box(g, `${picker} .md-scroll-field`)
      assert.strictEqual(back.width, 100)
    })
  )

  it.effect("the input pickers", () =>
    Effect.gen(function* () {
      const g = yield* Gallery
      yield* g.open("time-pickers")
      const picker = `[data-demo="input-12h"] .md-time-picker`
      const surface = yield* box(g, picker)
      assert.deepStrictEqual([surface.width, surface.height], [304, 200])
      const selected = `${picker} .md-time-picker__input-field[data-selected] .md-time-picker__input-box`
      const dims = yield* box(g, selected)
      assert.deepStrictEqual([dims.width, dims.height, dims.x - surface.x, dims.y - surface.y], [100, 120, 12, 12])
      const s = yield* g.style(selected, ["background-color", "color", "border-top-left-radius"])
      assert.strictEqual(hex(s["background-color"]), "#ffffff")
      assert.strictEqual(hex(s.color), "#6750a4")
      assert.strictEqual(px(s["border-top-left-radius"]), 16)
      const input = yield* g.style(`${picker} .md-time-picker__input`, ["font-size", "caret-color"])
      assert.strictEqual(px(input["font-size"]), 57)
      assert.strictEqual(hex(input["caret-color"]), "#6750a4")
      const surface24 = yield* box(g, `[data-demo="input-24h"] .md-time-picker`)
      assert.deepStrictEqual([surface24.width, surface24.height], [304, 200])
    })
  )

  it.effect("typing replaces a field's number, and a full hour moves on to the minutes", () =>
    Effect.gen(function* () {
      const g = yield* Gallery
      yield* g.open("time-pickers")
      const inputs = g.page.locator(`[data-demo="input-12h"] .md-time-picker__input`)
      yield* Effect.promise(async () => {
        await inputs.nth(0).click()
        await g.page.keyboard.type("1")
        await g.page.keyboard.type("1")
        await until(
          g.page,
          () =>
            document.activeElement === document.querySelectorAll(`[data-demo="input-12h"] .md-time-picker__input`)[1]
        )
        await g.page.keyboard.type("45")
        await g.page.keyboard.press("Tab")
      })
      const values = yield* Effect.promise(async () => [
        await inputs.nth(0).inputValue(),
        await inputs.nth(1).inputValue()
      ])
      assert.deepStrictEqual(values, ["11", "45"])
    })
  )

  // https://m3.material.io/components/time-pickers/guidelines: swap the dial's
  // orientation to the available vertical space, never cut it off.
  it.effect("the dialog lays its dial beside the time in a landscape window, over it in a portrait one", () =>
    Effect.gen(function* () {
      const g = yield* Gallery
      yield* g.open("time-pickers")
      const picker = `.md-time-picker-dialog .md-time-picker`
      const layout = (width: number, height: number) =>
        Effect.gen(function* () {
          yield* Effect.promise(() => g.page.setViewportSize({ width, height }))
          yield* Effect.promise(() =>
            until(
              g.page,
              (landscape) =>
                document.querySelector(".md-time-picker-dialog .md-time-picker")?.getAttribute("data-orientation") ===
                (landscape ? "horizontal" : "vertical"),
              width > height
            )
          )
          yield* Effect.promise(() => settleMotion(g.page))
          const surface = yield* box(g, picker)
          return [surface.y, surface.width, surface.height]
        })
      yield* Effect.promise(async () => {
        await g.page.locator(`[data-demo="open-dialog"]`).click()
        await g.page.locator(picker).waitFor()
      })
      const short = yield* layout(1440, 480)
      const portrait = yield* layout(400, 800)
      yield* Effect.promise(async () => {
        await g.page.setViewportSize({ width: 1440, height: 1000 })
        await g.page.keyboard.press("Escape")
        await g.page.locator(picker).waitFor({ state: "detached" })
      })
      // 572 × 364dp beside, 304 × 472dp over; both inside the window's 24dp margins.
      assert.deepStrictEqual(short, [58, 572, 364])
      assert.deepStrictEqual(portrait, [164, 304, 472])
    })
  )

  it.effect("dark scheme uses the dark roles", () =>
    Effect.gen(function* () {
      const g = yield* Gallery
      yield* g.open("time-pickers", { colorScheme: "dark" })
      const picker = `[data-demo="dial-12h"] .md-time-picker`
      const s = yield* g.style(picker, ["background-color"])
      assert.strictEqual(hex(s["background-color"]), "#211f26")
      const selector = yield* g.style(`${picker} .md-time-picker__selector`, ["background-color"])
      assert.strictEqual(hex(selector["background-color"]), "#d0bcff")
      const period = yield* g.style(`${picker} .md-time-picker__period-button[aria-checked="true"]`, [
        "background-color"
      ])
      assert.strictEqual(hex(period["background-color"]), "#4f378b")
    })
  )
})

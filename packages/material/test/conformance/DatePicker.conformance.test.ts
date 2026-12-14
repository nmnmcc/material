// Date picker sizes, colors and type (md.comp.date-picker, md.comp.date-input):
// https://m3.material.io/components/date-pickers/specs
import { assert, layer } from "@effect/vitest"
import { Effect } from "effect"
import { Gallery, hex, px, settleMotion } from "./Gallery.ts"

/** A box in whole pixels: Firefox lays out in fractions of one. */
const box = (g: Gallery["Service"], selector: string) =>
  Effect.map(g.box(selector), (b) => {
    const round = Math.round
    return { x: round(b.x), y: round(b.y), width: round(b.width), height: round(b.height) }
  })

const modal = `[data-demo="modal-selected"] .md-date-picker`
const near = (actual: number, expected: number, label: string) =>
  assert.isTrue(Math.abs(actual - expected) < 0.6, `${label}: ${actual} ≠ ${expected}`)

layer(Gallery.layer)("DatePicker conformance", (it) => {
  it.effect("the modal date picker's layout", () =>
    Effect.gen(function* () {
      const g = yield* Gallery
      yield* g.open("date-pickers")
      const surface = yield* box(g, modal)
      assert.strictEqual(surface.width, 360)
      // Always six weeks: header 120, selection row 56, weekdays 48, 6 × 48 weeks, actions 60.
      near(surface.height, 120 + 56 + 48 + 6 * 48 + 60, "height")
      const s = yield* g.style(modal, ["border-top-left-radius", "background-color"])
      assert.strictEqual(px(s["border-top-left-radius"]), 28)
      assert.strictEqual(hex(s["background-color"]), "#ece6f0")

      const header = yield* box(g, `${modal} .md-date-picker__header`)
      assert.strictEqual(header.height, 120)
      const hs = yield* g.style(`${modal} .md-date-picker__header`, [
        "padding-top",
        "padding-right",
        "padding-bottom",
        "padding-left",
        "border-bottom-width",
        "border-bottom-color"
      ])
      // The 12dp bottom padding holds the 1dp divider.
      assert.deepStrictEqual(
        [
          px(hs["padding-top"]),
          px(hs["padding-right"]),
          px(hs["padding-bottom"]) + px(hs["border-bottom-width"]),
          px(hs["padding-left"])
        ],
        [16, 12, 12, 24]
      )
      assert.strictEqual(px(hs["border-bottom-width"]), 1)
      assert.strictEqual(hex(hs["border-bottom-color"]), "#cac4d0")
      const supporting = yield* g.style(`${modal} .md-date-picker__supporting-text`, ["font-size", "color"])
      assert.strictEqual(px(supporting["font-size"]), 14)
      assert.strictEqual(hex(supporting.color), "#49454f")
      const headline = yield* g.style(`${modal} .md-date-picker__headline`, ["font-size", "line-height", "color"])
      assert.strictEqual(px(headline["font-size"]), 32)
      assert.strictEqual(px(headline["line-height"]), 40)
      assert.strictEqual(hex(headline.color), "#49454f")
      const headlineBox = yield* box(g, `${modal} .md-date-picker__headline`)
      // 16dp of padding, the supporting text in 16dp, then 36dp.
      assert.strictEqual(headlineBox.y - surface.y, 16 + 16 + 36)

      const selection = yield* box(g, `${modal} .md-date-picker__selection`)
      assert.strictEqual(selection.height, 56)
      const menu = yield* box(g, `${modal} .md-date-picker__menu-button`)
      assert.strictEqual(menu.height, 40)
      assert.strictEqual(menu.x - surface.x, 16)
      const ms = yield* g.style(`${modal} .md-date-picker__menu-button`, [
        "padding-left",
        "padding-right",
        "column-gap",
        "font-size"
      ])
      assert.deepStrictEqual([ms["padding-left"], ms["padding-right"], ms["column-gap"]].map(px), [8, 4, 8])
      assert.strictEqual(px(ms["font-size"]), 14)
      const arrow = yield* box(g, `${modal} .md-date-picker__menu-arrow`)
      assert.strictEqual(arrow.width, 18)
      const next = yield* box(g, `${modal} [aria-label="Next month"]`)
      assert.strictEqual(next.width, 40)
      // The 48dp target ends 12dp before the edge.
      assert.strictEqual(surface.x + 360 - (next.x + next.width), 12 + 4)

      const weekday = yield* box(g, `${modal} .md-date-picker__weekday`)
      assert.deepStrictEqual([weekday.width, weekday.height], [48, 48])
      assert.strictEqual(weekday.x - surface.x, 12)
      const ws = yield* g.style(`${modal} .md-date-picker__weekday`, ["font-size", "color"])
      assert.strictEqual(px(ws["font-size"]), 16)
      assert.strictEqual(hex(ws.color), "#1d1b20")
      const cell = yield* box(g, `${modal} .md-date-picker__cell:has(.md-date-picker__day)`)
      assert.deepStrictEqual([cell.width, cell.height], [48, 48])

      const actions = yield* box(g, `${modal} .md-date-picker__actions`)
      assert.strictEqual(actions.height, 60)
      const ok = yield* box(g, `${modal} .md-date-picker__actions .md-button:last-child`)
      assert.strictEqual(ok.height, 40)
      assert.strictEqual(ok.y - actions.y, 8)
      assert.strictEqual(surface.x + 360 - (ok.x + ok.width), 12)
    })
  )

  it.effect("calendar cells have their states' colors", () =>
    Effect.gen(function* () {
      const g = yield* Gallery
      yield* g.open("date-pickers")
      const selected = `${modal} .md-date-picker__day[data-selected]`
      const dims = yield* box(g, selected)
      assert.deepStrictEqual([dims.width, dims.height], [40, 40])
      const s = yield* g.style(selected, [
        "background-color",
        "color",
        "border-top-left-radius",
        "font-size",
        "font-weight"
      ])
      assert.strictEqual(hex(s["background-color"]), "#6750a4")
      assert.strictEqual(hex(s.color), "#ffffff")
      // Full rounding: the token is larger than the half height.
      assert.isAtLeast(px(s["border-top-left-radius"]), 20)
      assert.strictEqual(px(s["font-size"]), 16)
      assert.strictEqual(s["font-weight"], "400")
      const today = yield* g.style(`${modal} .md-date-picker__day[data-today]`, [
        "border-top-color",
        "border-top-width",
        "color"
      ])
      assert.strictEqual(hex(today["border-top-color"]), "#6750a4")
      assert.strictEqual(px(today["border-top-width"]), 1)
      assert.strictEqual(hex(today.color), "#6750a4")
      const plain = yield* g.style(`${modal} .md-date-picker__day:not([data-today], [data-selected])`, [
        "color",
        "background-color"
      ])
      assert.strictEqual(hex(plain.color), "#1d1b20")
      assert.strictEqual(hex(plain["background-color"]), "#00000000")
      // Days outside min and max, or unavailable, are at 38%.
      const disabled = yield* g.style(`[data-demo="modal-constrained"] .md-date-picker__day[data-unavailable]`, [
        "opacity"
      ])
      assert.strictEqual(Number(disabled.opacity), 0.38)

      // The range: filled ends and a 40dp secondary-container band between them.
      const range = `[data-demo="range-selected"]`
      const start = yield* g.style(`${range} .md-date-picker__day[data-range-start]`, ["background-color", "color"])
      assert.strictEqual(hex(start["background-color"]), "#6750a4")
      assert.strictEqual(hex(start.color), "#ffffff")
      const middle = `${range} .md-date-picker__day[data-in-range]:not([data-range-start], [data-range-end])`
      const ms = yield* g.style(middle, ["background-color", "color"])
      assert.strictEqual(hex(ms["background-color"]), "#00000000")
      assert.strictEqual(hex(ms.color), "#4a4458")
      const band = yield* g.style(
        `${range} .md-date-picker__cell:has(> [data-in-range]:not([data-range-start], [data-range-end]))`,
        ["background-color", "top", "bottom", "left", "right"],
        "::before"
      )
      assert.strictEqual(hex(band["background-color"]), "#e8def8")
      assert.deepStrictEqual([band.top, band.bottom, band.left, band.right].map(px), [4, 4, 0, 0])
      const startBand = yield* g.style(`${range} .md-date-picker__cell:has(> [data-range-start])`, ["left"], "::before")
      assert.strictEqual(px(startBand.left), 24)
    })
  )

  it.effect("the year grid", () =>
    Effect.gen(function* () {
      const g = yield* Gallery
      yield* g.open("date-pickers")
      yield* Effect.promise(() => g.page.locator(`${modal} .md-date-picker__menu-button`).click())
      const surface = yield* box(g, modal)
      // The same height as the days.
      near(surface.height, 572, "height")
      const container = yield* box(g, `${modal} .md-date-picker__years-container`)
      assert.strictEqual(container.height, 336)
      const row = yield* box(g, `${modal} .md-date-picker__year-row`)
      assert.deepStrictEqual([row.width, row.height], [312, 52])
      assert.strictEqual(row.x - surface.x, 24)
      const year = `${modal} .md-date-picker__year[data-selected]`
      const dims = yield* box(g, year)
      assert.deepStrictEqual([dims.width, dims.height], [72, 36])
      const s = yield* g.style(year, [
        "background-color",
        "color",
        "font-size",
        "font-weight",
        "border-top-left-radius"
      ])
      assert.strictEqual(hex(s["background-color"]), "#6750a4")
      assert.strictEqual(hex(s.color), "#ffffff")
      assert.strictEqual(px(s["font-size"]), 16)
      assert.strictEqual(s["font-weight"], "500")
      assert.isAtLeast(px(s["border-top-left-radius"]), 18)
      const plain = yield* g.style(`${modal} .md-date-picker__year:not([data-selected], [data-current])`, [
        "color",
        "font-weight"
      ])
      assert.strictEqual(hex(plain.color), "#49454f")
      assert.strictEqual(plain["font-weight"], "400")
      const actions = yield* g.style(`${modal} .md-date-picker__actions`, ["border-top-width", "border-top-color"])
      assert.strictEqual(px(actions["border-top-width"]), 1)
      assert.strictEqual(hex(actions["border-top-color"]), "#cac4d0")
    })
  )

  it.effect("the input date pickers", () =>
    Effect.gen(function* () {
      const g = yield* Gallery
      yield* g.open("date-pickers")
      const single = `[data-demo="modal-input"] .md-date-picker`
      const surface = yield* box(g, single)
      assert.deepStrictEqual([surface.width, surface.height], [328, 278])
      const header = yield* box(g, `${single} .md-date-picker__header`)
      assert.strictEqual(header.height, 128)
      // The date field is an outlined text field.
      const container = `${single} .md-text-field__container`
      const field = yield* box(g, container)
      assert.deepStrictEqual([field.width, field.height], [280, 56])
      assert.deepStrictEqual([field.x - surface.x, field.y - surface.y], [24, 128 + 18])
      const outline = yield* g.style(`${single} .md-text-field__outline`, [
        "border-top-left-radius",
        "border-top-width",
        "border-top-color"
      ])
      assert.strictEqual(px(outline["border-top-left-radius"]), 4)
      assert.strictEqual(px(outline["border-top-width"]), 1)
      assert.strictEqual(hex(outline["border-top-color"]), "#79747e")
      const input = yield* g.style(`${single} .md-text-field__input`, ["font-size", "color"])
      assert.strictEqual(px(input["font-size"]), 16)
      assert.strictEqual(hex(input.color), "#1d1b20")
      const inputBox = yield* box(g, `${single} .md-text-field__input`)
      assert.strictEqual(inputBox.x - field.x, 16)
      // A filled field floats its label: body-small, centred on the top edge.
      const label = yield* box(g, `${single} .md-text-field__floating-label`)
      near(label.y + label.height / 2, field.y, "floating label centre")
      const ls = yield* g.style(`${single} .md-text-field__floating-label`, ["font-size", "color"])
      assert.strictEqual(px(ls["font-size"]), 12)
      const supporting = yield* g.style(`${single} .md-text-field__supporting-text`, ["font-size", "color"])
      assert.strictEqual(px(supporting["font-size"]), 12)
      assert.strictEqual(hex(supporting.color), "#49454f")
      const supportingBox = yield* box(g, `${single} .md-text-field__supporting-text`)
      assert.strictEqual(supportingBox.x - field.x, 16)

      const range = `[data-demo="range-input"] .md-date-picker`
      const rangeSurface = yield* box(g, range)
      assert.deepStrictEqual([rangeSurface.width, rangeSurface.height], [328, 278])
      const fields = yield* Effect.promise(() =>
        g.page
          .locator(`${range} .md-text-field__container`)
          .evaluateAll((els) => els.map((el) => el.getBoundingClientRect().width))
      )
      assert.deepStrictEqual(fields, [134, 134])
    })
  )

  it.effect("the full-screen range picker", () =>
    Effect.gen(function* () {
      const g = yield* Gallery
      yield* g.open("date-pickers")
      const range = `[data-demo="range-selected"] .md-date-picker`
      const surface = yield* box(g, range)
      assert.deepStrictEqual([surface.width, surface.height], [360, 696])
      const header = yield* box(g, `${range} .md-date-range-picker__header`)
      assert.strictEqual(header.height, 128)
      const close = yield* box(g, `${range} [aria-label="Close"]`)
      assert.deepStrictEqual([close.x - surface.x, close.y - surface.y], [4, 12])
      const headline = yield* g.style(`${range} .md-date-range-picker__headline`, ["font-size", "line-height"])
      assert.strictEqual(px(headline["font-size"]), 22)
      assert.strictEqual(px(headline["line-height"]), 28)
      const headlineBox = yield* box(g, `${range} .md-date-range-picker__headline`)
      assert.strictEqual(headlineBox.x - surface.x, 64)
      const weekdays = yield* box(g, `${range} .md-date-range-picker__weekdays`)
      assert.strictEqual(weekdays.height, 48)
      const title = yield* box(g, `${range} .md-date-range-picker__month-title`)
      assert.strictEqual(title.height, 48)
      const ts = yield* g.style(`${range} .md-date-range-picker__month-title`, ["font-size", "padding-left", "color"])
      assert.strictEqual(px(ts["font-size"]), 14)
      assert.strictEqual(px(ts["padding-left"]), 24)
      assert.strictEqual(hex(ts.color), "#49454f")
    })
  )

  it.effect("the docked date picker and its month list", () =>
    Effect.gen(function* () {
      const g = yield* Gallery
      yield* g.open("date-pickers")
      const docked = `[data-demo="docked-selected"]`
      const field = yield* box(g, `${docked} .md-text-field__container`)
      assert.deepStrictEqual([field.width, field.height], [312, 56])
      yield* Effect.promise(() => g.page.locator(`${docked} .md-date-picker__field-trailing`).click())
      const popup = `.md-docked-date-picker__popup[data-open]`
      const dims = yield* box(g, popup)
      assert.deepStrictEqual([dims.width, dims.height], [360, 64 + 48 + 6 * 48 + 4 + 56])
      // 27dp under the field, aligned with its start.
      near(dims.x - field.x, 0, "popup start")
      near(dims.y - field.y, 56 + 27, "popup top")
      const s = yield* g.style(popup, ["border-top-left-radius", "background-color"])
      assert.strictEqual(px(s["border-top-left-radius"]), 16)
      assert.strictEqual(hex(s["background-color"]), "#ece6f0")
      const selection = yield* box(g, `${popup} .md-docked-date-picker__selection`)
      assert.strictEqual(selection.height, 64)
      const groups = yield* Effect.promise(() =>
        g.page.locator(`${popup} .md-date-picker__menu-group`).evaluateAll((els) =>
          els.map((el) => {
            const r = el.getBoundingClientRect()
            return [Math.round(r.x), Math.round(r.right)]
          })
        )
      )
      // The month group starts at the popup's start, the year group ends at its end.
      assert.strictEqual(groups[0]![0]!, dims.x)
      assert.strictEqual(groups[1]![1]!, dims.x + 360)
      const outside = yield* g.style(`${popup} .md-date-picker__day[data-outside-month]`, ["color"])
      assert.strictEqual(hex(outside.color), "#1d1b2061")
      const actions = yield* box(g, `${popup} .md-date-picker__actions`)
      assert.strictEqual(actions.height, 56)

      // Month view: a 336dp list of 48dp rows under a divided selection row.
      yield* Effect.promise(() => g.page.locator(`${popup} [aria-label^="Month:"]`).click())
      const listBox = yield* box(g, `${popup} .md-docked-date-picker__list`)
      assert.strictEqual(listBox.height, 336)
      const option = yield* box(g, `${popup} .md-date-picker__option`)
      assert.strictEqual(option.height, 48)
      const chosen = `${popup} .md-date-picker__option[aria-selected="true"]`
      const cs = yield* g.style(chosen, ["background-color"])
      assert.strictEqual(hex(cs["background-color"]), "#e7e0ec")
      const check = yield* g.style(`${chosen} .md-date-picker__option-check`, ["color"])
      assert.strictEqual(hex(check.color), "#1d1b20")
      const monthView = yield* box(g, popup)
      assert.strictEqual(monthView.height, 428)
      const year = yield* g.style(`${popup} [aria-label^="Year:"]`, ["opacity"])
      assert.strictEqual(Number(year.opacity), 0.38)
      const divider = yield* g.style(`${popup} .md-docked-date-picker__selection`, [
        "border-bottom-width",
        "border-bottom-color"
      ])
      assert.strictEqual(px(divider["border-bottom-width"]), 1)
      assert.strictEqual(hex(divider["border-bottom-color"]), "#cac4d0")
    })
  )

  it.effect("dark scheme uses the dark roles", () =>
    Effect.gen(function* () {
      const g = yield* Gallery
      yield* g.open("date-pickers", { colorScheme: "dark" })
      const s = yield* g.style(modal, ["background-color", "color"])
      assert.strictEqual(hex(s["background-color"]), "#2b2930")
      const selected = yield* g.style(`${modal} .md-date-picker__day[data-selected]`, ["background-color", "color"])
      assert.strictEqual(hex(selected["background-color"]), "#d0bcff")
      assert.strictEqual(hex(selected.color), "#381e72")
    })
  )

  it.effect("the month list scrolls to the month without scrolling the page", () =>
    Effect.gen(function* () {
      const g = yield* Gallery
      yield* g.open("date-pickers")
      const docked = g.page.locator(`[data-demo="docked-selected"]`)
      const popup = g.page.locator(`.md-docked-date-picker__popup[data-open]`)
      yield* Effect.promise(() => docked.locator(`.md-date-picker__field-trailing`).click())
      const scrolls = () =>
        Effect.promise(() =>
          popup.evaluate((el) => [
            window.scrollY,
            el.scrollTop,
            el.querySelector(".md-docked-date-picker__list")?.scrollTop ?? 0
          ])
        )
      const [page0] = yield* scrolls()
      yield* Effect.promise(() => popup.locator(`[aria-label^="Month:"]`).click())
      const [page1, popupTop, listTop] = yield* scrolls()
      assert.deepStrictEqual([page1, popupTop], [page0, 0])
      assert.isAbove(listTop!, 0)
      // Choosing closes the list and returns focus to the month button.
      // By position, whatever the month names are.
      yield* Effect.promise(() => popup.getByRole("option").nth(8).click())
      const focused = yield* Effect.promise(() =>
        g.page.evaluate(() => document.activeElement?.getAttribute("aria-label"))
      )
      assert.match(focused!, /^Month: /)
      yield* Effect.promise(() => g.page.keyboard.press("Shift+Y"))
      const option = yield* Effect.promise(() => g.page.evaluate(() => document.activeElement?.textContent))
      assert.match(option!, /2025/)
    })
  )

  it.effect("a date typed with spaces is read", () =>
    Effect.gen(function* () {
      const g = yield* Gallery
      yield* g.open("date-pickers")
      const docked = g.page.locator(`[data-demo="docked-selected"]`)
      yield* Effect.promise(() => docked.locator(`.md-date-picker__field-trailing`).click())
      const input = docked.locator(`input.md-text-field__input`)
      yield* Effect.promise(async () => {
        await g.page.keyboard.press("Escape")
        await g.page.locator(".md-docked-date-picker__popup[data-open]").waitFor({ state: "detached" })
        // The order the demo's locale, en-US, writes dates in.
        const order = await g.page.evaluate(() =>
          new Intl.DateTimeFormat("en-US")
            .formatToParts(new Date(2025, 8, 3))
            .map((p) => p.type)
            .filter((type) => type !== "literal")
        )
        await input.fill(order.map((type) => (type === "year" ? "2025" : type === "month" ? "9" : "3")).join(" "))
        await input.press("Enter")
        await settleMotion(g.page)
        await input.blur()
        await settleMotion(g.page)
      })
      // Read in the locale's order, then written in its pattern.
      assert.match(yield* Effect.promise(() => input.inputValue()), /(09\D+03\D+2025|2025\D+09\D+03|03\D+09\D+2025)/)
    })
  )

  it.effect("a dialog opens on a day, and the docked picker on the selected one", () =>
    Effect.gen(function* () {
      const g = yield* Gallery
      yield* g.open("date-pickers")
      const focused = () =>
        Effect.promise(() =>
          g.page.evaluate(() =>
            document.activeElement?.closest("td") !== null ? document.activeElement?.getAttribute("aria-label") : null
          )
        )
      yield* Effect.promise(async () => {
        await g.page.locator(`[data-demo="open-date-dialog"]`).click()
        await g.page.locator(`.md-date-picker-dialog__popup`).waitFor()
        await settleMotion(g.page)
      })
      // A day of the dialog's grid, not the toggle in its header.
      assert.isNotNull(yield* focused())
      assert.isTrue(
        yield* Effect.promise(() =>
          g.page.evaluate(() => document.activeElement?.closest(".md-date-picker-dialog__popup") !== null)
        )
      )
      yield* Effect.promise(async () => {
        await g.page.keyboard.press("Escape")
        await g.page.locator(`.md-date-picker-dialog__popup`).waitFor({ state: "detached" })
        await g.page.locator(`[data-demo="docked-selected"] .md-date-picker__field-trailing`).click()
        await settleMotion(g.page)
      })
      assert.isNotNull(yield* focused())
    })
  )

  // https://m3.material.io/components/date-pickers/accessibility: Shift + Y moves to the year list,
  // and the button that opens it names the shortcut.
  it.effect("Shift+Y on a modal picker's day opens its year list on the shown year", () =>
    Effect.gen(function* () {
      const g = yield* Gallery
      yield* g.open("date-pickers")
      const result = yield* Effect.promise(async () => {
        const menu = g.page.locator(`${modal} .md-date-picker__selection .md-date-picker__menu-button`).first()
        await menu.hover()
        const tooltip = g.page.locator(`.md-plain-tooltip:visible`)
        await tooltip.waitFor()
        const tip = await tooltip.textContent()
        await g.page.mouse.move(0, 0)
        await tooltip.waitFor({ state: "hidden" })
        await g.page.locator(`${modal} .md-date-picker__day[data-selected]`).focus()
        await g.page.keyboard.press("Shift+Y")
        await settleMotion(g.page)
        const view = await g.page.locator(modal).getAttribute("data-view")
        const focused = await g.page.evaluate(() => document.activeElement?.textContent)
        await g.page.keyboard.press("Escape")
        return [tip, view, focused]
      })
      assert.deepStrictEqual(result, ["Year (Shift+Y)", "year", "2025"])
    })
  )

  // https://m3.material.io/components/date-pickers/accessibility: the shortcuts work from the day
  // that holds focus when the docked calendar opens.
  it.effect("Shift+M and Shift+Y on a docked day move to the month and year lists", () =>
    Effect.gen(function* () {
      const g = yield* Gallery
      yield* g.open("date-pickers")
      const docked = `[data-demo="docked-selected"]`
      const from = (keys: string) =>
        Effect.promise(async () => {
          await g.page.locator(`${docked} .md-date-picker__field-trailing`).click()
          await settleMotion(g.page)
          const day = await g.page.evaluate(() => document.activeElement?.classList.contains("md-date-picker__day"))
          await g.page.keyboard.press(keys)
          await settleMotion(g.page)
          const focused = await g.page.evaluate(() => [
            document.activeElement?.getAttribute("role"),
            document.activeElement?.querySelector(".md-date-picker__option-label")?.textContent
          ])
          await g.page.keyboard.press("Escape")
          await g.page.locator(`${docked} .md-docked-date-picker__popup`).waitFor({ state: "hidden" })
          return [day, ...focused]
        })
      assert.deepStrictEqual(yield* from("Shift+M"), [true, "option", "August"])
      assert.deepStrictEqual(yield* from("Shift+Y"), [true, "option", "2025"])
    })
  )

  // https://m3.material.io/components/date-pickers/accessibility: "Affordance for keyboard shortcuts".
  it.effect("each docked button with a shortcut names it in a plain tooltip, read out as its description", () =>
    Effect.gen(function* () {
      const g = yield* Gallery
      yield* g.open("date-pickers")
      const popup = `[data-demo="docked-selected"] .md-docked-date-picker__popup`
      const tip = (name: string) =>
        Effect.promise(async () => {
          const button = g.page.locator(`${popup} button[aria-label^="${name}"]`).first()
          await button.hover()
          const tooltip = g.page.locator(`.md-plain-tooltip:visible`)
          await tooltip.waitFor()
          const id = await button.getAttribute("aria-describedby")
          const description = id === null ? null : await g.page.locator(`[id="${id}"]`).textContent()
          const text = await tooltip.textContent()
          await g.page.mouse.move(0, 0)
          await tooltip.waitFor({ state: "hidden" })
          return [text, description]
        })
      yield* Effect.promise(async () => {
        await g.page.locator(`[data-demo="docked-selected"] .md-date-picker__field-trailing`).click()
        await g.page.locator(popup).waitFor()
        await settleMotion(g.page)
      })
      const expected = [
        ["Previous month", "Previous month (Page up)"],
        ["Next month", "Next month (Page down)"],
        ["Previous year", "Previous year (Shift+Page up)"],
        ["Next year", "Next year (Shift+Page down)"],
        ["Month:", "Month (Shift+M)"],
        ["Year:", "Year (Shift+Y)"]
      ] as const
      for (const [name, text] of expected) assert.deepStrictEqual(yield* tip(name), [text, text], name)
      yield* Effect.promise(async () => {
        await g.page.keyboard.press("Escape")
        await g.page.locator(popup).waitFor({ state: "hidden" })
      })
    })
  )

  // https://m3.material.io/components/date-pickers/guidelines#compact-breakpoint
  // https://m3.material.io/foundations/layout/breakpoints/overview
  it.effect("the range dialog goes full-screen in a compact window only; a short window shortens it", () =>
    Effect.gen(function* () {
      const g = yield* Gallery
      yield* g.open("date-pickers")
      const picker = `.md-date-picker-dialog .md-date-range-picker`
      const measure = (width: number, height: number) =>
        Effect.gen(function* () {
          yield* Effect.promise(() => g.page.setViewportSize({ width, height }))
          yield* Effect.promise(() => settleMotion(g.page))
          const surface = yield* box(g, picker)
          const { "border-top-left-radius": radius } = yield* g.style(picker, ["border-top-left-radius"])
          // The months scroll inside the dialog; the viewport behind it never does.
          const scrolls = yield* Effect.promise(() =>
            g.page.evaluate(() => {
              const viewport = document.querySelector(".md-date-picker-dialog__viewport")
              return viewport === null ? null : viewport.scrollHeight > viewport.clientHeight
            })
          )
          return { surface, radius: px(radius), scrolls }
        })
      yield* Effect.promise(async () => {
        await g.page.locator(`[data-demo="open-range-dialog"]`).click()
        await g.page.locator(`.md-date-picker-dialog__popup`).waitFor()
      })
      const tall = yield* measure(1440, 1000)
      const short = yield* measure(1440, 600)
      const compact = yield* measure(599, 900)
      yield* Effect.promise(async () => {
        await g.page.setViewportSize({ width: 1440, height: 1000 })
        await g.page.keyboard.press("Escape")
        await g.page.locator(`.md-date-picker-dialog__popup`).waitFor({ state: "detached" })
      })
      assert.deepStrictEqual(
        [tall.surface.width, tall.surface.height, tall.radius, tall.scrolls],
        [360, 696, 28, false]
      )
      // 600dp less the dialog's 24dp margins above and below.
      assert.deepStrictEqual(
        [short.surface.width, short.surface.height, short.surface.y, short.radius, short.scrolls],
        [360, 552, 24, 28, false]
      )
      assert.deepStrictEqual(
        [compact.surface.width, compact.surface.height, compact.radius, compact.scrolls],
        [599, 900, 0, false]
      )
    })
  )
})

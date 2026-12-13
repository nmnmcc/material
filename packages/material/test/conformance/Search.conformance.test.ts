// Search: the bar and its views against
// https://m3.material.io/components/search/specs and the md.comp.search-bar
// and md.comp.search-view tokens.
import { assert, layer } from "@effect/vitest"
import { Effect } from "effect"
import { Gallery, hex, px } from "./Gallery.ts"

const demo = (id: string) => `[data-demo="${id}"]`

const light = {
  surfaceContainerHigh: "#ece6f0",
  surface: "#fef7ff",
  onSurface: "#1d1b20",
  onSurfaceVariant: "#49454f",
  outlineVariant: "#cac4d0",
  primary: "#6750a4"
} as const

const openView = Effect.fnUntraced(function* (id: string, colorScheme: "light" | "dark" = "light") {
  const g = yield* Gallery
  yield* g.open("search", { colorScheme })
  yield* Effect.promise(() => g.page.reload())
  yield* Effect.promise(() => g.page.evaluate(() => document.fonts.ready.then(() => undefined)))
  yield* Effect.promise(() => g.page.locator(`${demo(id)} .md-search__trigger`).click())
  yield* Effect.promise(() => g.page.waitForTimeout(500))
  return g
})

layer(Gallery.layer)("Search conformance", (it) => {
  it.effect("bar: 56dp pill on surface-container-high, icon at 16dp, text at 56dp", () =>
    Effect.gen(function* () {
      const g = yield* Gallery
      yield* g.open("search")
      const bar = yield* g.box(`${demo("bar")} .md-search__bar`)
      assert.strictEqual(bar.height, 56)
      const s = yield* g.style(`${demo("bar")} .md-search__bar`, ["background-color", "border-top-left-radius"])
      assert.strictEqual(hex(s["background-color"]), light.surfaceContainerHigh)
      // corner-full: at least half the 56dp height.
      assert.isAtLeast(px(s["border-top-left-radius"]), 28)
      const icon = yield* g.box(`${demo("bar")} .md-search__leading .md-icon`)
      assert.strictEqual(icon.x - bar.x, 16)
      assert.strictEqual(icon.width, 24)
      const text = yield* g.box(`${demo("bar")} .md-search__text`)
      assert.strictEqual(text.x - bar.x, 56)
      const t = yield* g.style(`${demo("bar")} .md-search__placeholder`, ["font-size", "line-height", "color"])
      assert.strictEqual(px(t["font-size"]), 16)
      assert.strictEqual(px(t["line-height"]), 24)
      assert.strictEqual(hex(t.color), light.onSurfaceVariant)
      const query = yield* g.style(`${demo("bar-query")} .md-search__text`, ["color"])
      assert.strictEqual(hex(query.color), light.onSurface)
    })
  )

  it.effect("bar: 48dp trailing targets, a 30dp avatar 16dp from the end", () =>
    Effect.gen(function* () {
      const g = yield* Gallery
      yield* g.open("search")
      const bar = yield* g.box(`${demo("bar-actions")} .md-search__bar`)
      const button = yield* g.box(`${demo("bar-actions")} .md-search__trailing .md-icon-button`)
      assert.strictEqual(button.width, 40)
      const avatar = yield* g.box(`${demo("bar-actions")} .md-search__avatar > *`)
      assert.strictEqual(avatar.width, 30)
      assert.strictEqual(avatar.height, 30)
      // In a 48dp target 4dp from the end.
      assert.strictEqual(bar.x + bar.width - (avatar.x + avatar.width), 13)
      assert.strictEqual(avatar.y - bar.y, 13)
      const icon = yield* g.style(`${demo("bar-actions")} .md-search__trailing .md-icon`, ["color"])
      assert.strictEqual(hex(icon.color), light.onSurfaceVariant)
      const two = yield* g.box(`${demo("bar-two-actions")} .md-search__bar`)
      const last = yield* g.box(`${demo("bar-two-actions")} .md-search__trailing .md-icon-button:last-child`)
      // A 48dp target 4dp from the end.
      assert.strictEqual(two.x + two.width - (last.x + last.width), 8)
    })
  )

  it.effect("docked, contained: pill header, suggestions 2dp below in a 12dp container", () =>
    Effect.gen(function* () {
      const g = yield* openView("docked-contained")
      const bar = yield* g.box(`${demo("docked-contained")} .md-search__bar`)
      const header = yield* g.box(`${demo("docked-contained")} .md-search__header`)
      assert.strictEqual(header.y, bar.y)
      assert.strictEqual(header.x, bar.x)
      assert.strictEqual(header.width, bar.width)
      assert.strictEqual(header.height, 56)
      const h = yield* g.style(`${demo("docked-contained")} .md-search__header`, [
        "background-color",
        "border-top-left-radius"
      ])
      assert.strictEqual(hex(h["background-color"]), light.surfaceContainerHigh)
      assert.isAtLeast(px(h["border-top-left-radius"]), 28)
      const results = yield* g.box(`${demo("docked-contained")} .md-search__results`)
      assert.strictEqual(results.y - (header.y + header.height), 2)
      const row = yield* g.box(`${demo("docked-contained")} .md-search__item`)
      assert.deepStrictEqual([row.x - results.x, row.y - results.y], [4, 4])
      const scrim = yield* g.style(`${demo("docked-contained")} .md-search__scrim`, ["background-color"])
      assert.strictEqual(hex(scrim["background-color"]), "#00000052")
      const r = yield* g.style(`${demo("docked-contained")} .md-search__results`, [
        "background-color",
        "border-top-left-radius"
      ])
      assert.strictEqual(hex(r["background-color"]), light.surfaceContainerHigh)
      assert.strictEqual(px(r["border-top-left-radius"]), 12)
      const focused = yield* Effect.promise(() =>
        g.page.evaluate(() => document.activeElement?.classList.contains("md-search__input") ?? false)
      )
      assert.isTrue(focused, "focus moves to the input")
      const caret = yield* g.style(`${demo("docked-contained")} .md-search__input`, [
        "caret-color",
        "color",
        "font-size"
      ])
      assert.strictEqual(hex(caret["caret-color"]), light.primary)
      assert.strictEqual(hex(caret.color), light.onSurface)
      assert.strictEqual(px(caret["font-size"]), 16)
    })
  )

  // Row metrics are the list's own spec; here, that the right list is used.
  it.effect("docked, contained: suggestions are Expressive list rows", () =>
    Effect.gen(function* () {
      const g = yield* openView("docked-contained")
      const list = `${demo("docked-contained")} .md-list.md-list--expressive`
      assert.isAtLeast((yield* g.box(`${list} > .md-search__item`)).height, 48)
      const label = yield* g.style(`${list} .md-list-item__headline`, ["font-size", "color"])
      assert.deepStrictEqual([px(label["font-size"]), hex(label.color)], [16, light.onSurface])
      const supporting = yield* g.style(`${list} .md-list-item__supporting-text`, ["font-size", "color"])
      assert.deepStrictEqual([px(supporting["font-size"]), hex(supporting.color)], [14, light.onSurfaceVariant])
    })
  )

  it.effect("docked, divided: one 28dp container, a divider, 56/72dp list items", () =>
    Effect.gen(function* () {
      const g = yield* openView("docked-divided")
      const view = `${demo("docked-divided")} .md-search__view`
      const v = yield* g.style(view, ["background-color", "border-top-left-radius"])
      assert.strictEqual(hex(v["background-color"]), light.surfaceContainerHigh)
      assert.strictEqual(px(v["border-top-left-radius"]), 28)
      const header = yield* g.box(`${view} .md-search__header`)
      assert.strictEqual(header.height, 56)
      const divider = yield* g.box(`${view} .md-search__divider`)
      assert.strictEqual(divider.height, 1)
      assert.strictEqual(divider.y, header.y + header.height)
      const d = yield* g.style(`${view} .md-search__divider`, ["background-color"])
      assert.strictEqual(hex(d["background-color"]), "#79747e", "outline")
      yield* g.box(`${view} .md-list--baseline > .md-search__item`)
    })
  )

  it.effect("full-screen: fills the window; contained header 12dp in, divided header 72dp", () =>
    Effect.gen(function* () {
      const g = yield* openView("full-screen-contained")
      const viewport = g.page.viewportSize()!
      const view = yield* g.box(`${demo("full-screen-contained")} .md-search__view`)
      assert.strictEqual(view.x, 0)
      assert.strictEqual(view.y, 0)
      assert.strictEqual(view.width, viewport.width)
      assert.strictEqual(view.height, viewport.height)
      const v = yield* g.style(`${demo("full-screen-contained")} .md-search__view`, ["background-color"])
      assert.strictEqual(hex(v["background-color"]), "#f7f2fa", "surface-container-low")
      const form = yield* g.box(`${demo("full-screen-contained")} .md-search__form`)
      assert.strictEqual(form.width, 720)
      const header = yield* g.box(`${demo("full-screen-contained")} .md-search__header`)
      assert.strictEqual(header.x - form.x, 12)
      assert.strictEqual(header.height, 56)
      yield* Effect.promise(() => g.page.keyboard.press("Escape"))

      yield* openView("full-screen-divided")
      const divided = yield* g.box(`${demo("full-screen-divided")} .md-search__header`)
      assert.strictEqual(divided.height, 72)
      const d = yield* g.style(`${demo("full-screen-divided")} .md-search__view`, ["background-color"])
      assert.strictEqual(hex(d["background-color"]), light.surfaceContainerHigh)
      const back = yield* g.box(`${demo("full-screen-divided")} .md-search__back`)
      assert.strictEqual(back.y - divided.y, 16)
    })
  )

  it.effect("Escape closes the view and returns focus to the bar", () =>
    Effect.gen(function* () {
      const g = yield* openView("docked-divided")
      yield* Effect.promise(() => g.page.keyboard.press("Escape"))
      yield* Effect.promise(() => g.page.waitForTimeout(500))
      const focused = yield* Effect.promise(() =>
        g.page.evaluate(() => document.activeElement?.classList.contains("md-search__trigger") ?? false)
      )
      assert.isTrue(focused)
      const expanded = yield* Effect.promise(() =>
        g.page.locator(`${demo("docked-divided")} .md-search__trigger`).getAttribute("aria-expanded")
      )
      assert.strictEqual(expanded, "false")
    })
  )

  it.effect("dark: the bar and the view follow the dark scheme", () =>
    Effect.gen(function* () {
      const g = yield* openView("docked-divided", "dark")
      const v = yield* g.style(`${demo("docked-divided")} .md-search__view`, ["background-color"])
      assert.strictEqual(hex(v["background-color"]), "#2b2930")
      const d = yield* g.style(`${demo("docked-divided")} .md-search__divider`, ["background-color"])
      assert.strictEqual(hex(d["background-color"]), "#938f99")
    })
  )

  // A caller may open the view itself: by a button elsewhere, with the bar
  // already on the page or rendered with the view.
  it.effect("opened by the caller: takes focus, picks, and gives focus back", () =>
    Effect.gen(function* () {
      const g = yield* Gallery
      yield* g.open("search")
      const settle = Effect.promise(() => g.page.waitForTimeout(700))
      const press = (key: string) =>
        Effect.andThen(
          Effect.promise(() => g.page.keyboard.press(key)),
          settle
        )
      const active = Effect.promise(() =>
        g.page.evaluate(
          () => document.activeElement?.getAttribute("data-demo") ?? document.activeElement?.className ?? ""
        )
      )
      for (const layout of ["docked", "fullScreen"]) {
        for (const opener of [`open-bar-${layout}`, `open-${layout}`]) {
          yield* Effect.promise(() => g.page.locator(demo(opener)).focus())
          yield* press("Enter")
          assert.include(yield* active, "md-search__input", opener)
          yield* press("Escape")
          assert.strictEqual(yield* active, opener)
          yield* press("Space")
          yield* press("ArrowDown")
          yield* press("Enter")
          assert.strictEqual(yield* active, opener, "after a pick")
          assert.match((yield* Effect.promise(() => g.page.locator("p[role=status]").textContent())) ?? "", /^Picked /)
        }
      }
      yield* Effect.promise(() => g.page.locator(demo("open-docked")).focus())
      yield* press("Space")
      yield* Effect.promise(() => g.page.mouse.click(1300, 500))
      yield* settle
      assert.strictEqual(
        yield* Effect.promise(() => g.page.locator(demo("external-docked")).count()),
        0,
        "outside press"
      )
      assert.strictEqual(yield* active, "open-docked")
    })
  )
})

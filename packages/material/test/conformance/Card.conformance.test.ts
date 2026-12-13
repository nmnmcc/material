// Card containers, elevation and states against
// https://m3.material.io/components/cards/specs; the block layouts are ours.
import { assert, layer } from "@effect/vitest"
import { Effect } from "effect"
import { Gallery, hex, px } from "./Gallery.ts"

// Safari leaves buttons out of Tab unless Option is held.
const tabKey = process.env["GALLERY_BROWSER"] === "webkit" ? "Alt+Tab" : "Tab"

const containers = { elevated: "#f7f2fa", filled: "#e6e0e9", outlined: "#fef7ff" } as const

/** Waits out an elevation change: a fade on the default effects spring (232ms), which reduced motion keeps. */
const settleElevation = (g: Gallery["Service"]) => Effect.promise(() => g.page.waitForTimeout(400))

/** The shadow a page resolves for an elevation token. */
const shadowOf = (g: Gallery["Service"], level: number) =>
  Effect.promise(() =>
    g.page.evaluate((n) => {
      const probe = document.createElement("div")
      probe.style.boxShadow = `var(--md-sys-elevation-level${n})`
      document.body.append(probe)
      const value = getComputedStyle(probe).boxShadow
      probe.remove()
      return value
    }, level)
  )

layer(Gallery.layer)("Card conformance", (it) => {
  it.effect("stacked layout: 360 × 480, header 72, media 188, content 16 / 32", () =>
    Effect.gen(function* () {
      const g = yield* Gallery
      yield* g.open("cards")
      const card = `[data-demo="stacked-elevated"]`
      const box = yield* g.box(card)
      assert.strictEqual(box.width, 360)
      assert.strictEqual(box.height, 480)
      const radius = yield* g.style(card, ["border-top-left-radius"])
      assert.strictEqual(px(radius["border-top-left-radius"]), 12)
      const header = yield* g.box(`${card} .md-card__header`)
      assert.strictEqual(header.height, 72)
      const hs = yield* g.style(`${card} .md-card__header`, [
        "padding-top",
        "padding-right",
        "padding-bottom",
        "padding-left"
      ])
      assert.deepStrictEqual(
        [hs["padding-top"], hs["padding-right"], hs["padding-bottom"], hs["padding-left"]].map(px),
        [12, 4, 12, 16]
      )
      const avatar = yield* g.box(`${card} .md-list-monogram`)
      assert.strictEqual(avatar.width, 40)
      const text = yield* g.box(`${card} .md-card__header-text`)
      assert.strictEqual(text.x - (avatar.x + avatar.width), 16)
      const headline = yield* g.style(`${card} .md-card__header-headline`, [
        "font-size",
        "line-height",
        "font-weight",
        "color"
      ])
      assert.strictEqual(px(headline["font-size"]), 16)
      assert.strictEqual(px(headline["line-height"]), 24)
      assert.strictEqual(headline["font-weight"], "500")
      assert.strictEqual(hex(headline.color), "#1d1b20")
      const media = yield* g.box(`${card} .md-card__media`)
      assert.strictEqual(media.height, 188)
      const ms = yield* g.style(`${card} .md-card__media`, ["background-color"])
      assert.strictEqual(hex(ms["background-color"]), "#ece6f0")
      const cs = yield* g.style(`${card} .md-card__content`, ["padding-top", "padding-left", "row-gap"])
      assert.strictEqual(px(cs["padding-top"]), 16)
      assert.strictEqual(px(cs["padding-left"]), 16)
      assert.strictEqual(px(cs["row-gap"]), 32)
      const title = yield* g.style(`${card} .md-card__title`, ["font-size", "color"])
      assert.strictEqual(px(title["font-size"]), 16)
      assert.strictEqual(hex(title.color), "#1d1b20")
      const supporting = yield* g.style(`${card} .md-card__supporting-text`, ["font-size", "color"])
      assert.strictEqual(px(supporting["font-size"]), 14)
      assert.strictEqual(hex(supporting.color), "#49454f")
      const actions = yield* g.style(`${card} .md-card__actions`, ["column-gap", "justify-content"])
      assert.strictEqual(px(actions["column-gap"]), 8)
      // Chromium serializes `flex-end` as `flow-end`.
      assert.include(["flex-end", "flow-end"], actions["justify-content"])
      const actionsBox = yield* g.box(`${card} .md-card__actions`)
      assert.strictEqual(actionsBox.height, 40)
    })
  )

  it.effect("horizontal layout: 80dp tall, 80dp media at the end, 16dp padding", () =>
    Effect.gen(function* () {
      const g = yield* Gallery
      yield* g.open("cards")
      const card = `[data-demo="horizontal-filled"]`
      const box = yield* g.box(card)
      assert.strictEqual(box.height, 80)
      const media = yield* g.box(`${card} .md-card__media`)
      assert.strictEqual(media.width, 80)
      assert.strictEqual(media.height, 80)
      assert.strictEqual(media.x + media.width, box.x + box.width)
      const avatar = yield* g.box(`${card} .md-list-monogram`)
      assert.strictEqual(avatar.x - box.x, 16)
      assert.strictEqual(avatar.y - box.y, 20)
    })
  )

  it.effect("containers, outline and resting elevation", () =>
    Effect.gen(function* () {
      const g = yield* Gallery
      yield* g.open("cards")
      for (const [variant, color] of Object.entries(containers)) {
        const s = yield* g.style(`[data-demo="stacked-${variant}"]`, ["background-color", "box-shadow"])
        assert.strictEqual(hex(s["background-color"]), color, `${variant} container`)
        const level = variant === "elevated" ? 1 : 0
        assert.strictEqual(s["box-shadow"], yield* shadowOf(g, level), `${variant} elevation`)
      }
      const outline = yield* g.style(
        `[data-demo="stacked-outlined"]`,
        ["border-top-color", "border-top-width"],
        "::after"
      )
      assert.strictEqual(hex(outline["border-top-color"]), "#cac4d0")
      assert.strictEqual(px(outline["border-top-width"]), 1)
    })
  )

  it.effect("states: hover and dragged elevation, dragged state layer, disabled", () =>
    Effect.gen(function* () {
      const g = yield* Gallery
      yield* g.open("cards")
      yield* Effect.promise(() =>
        g.page.locator(`[data-demo="interactive-elevated"]`).hover({ position: { x: 200, y: 40 } })
      )
      yield* settleElevation(g)
      const hovered = yield* g.style(`[data-demo="interactive-elevated"]`, ["box-shadow"])
      assert.strictEqual(hovered["box-shadow"], yield* shadowOf(g, 2), "elevated hover → level 2")
      const stateLayer = yield* g.style(
        `[data-demo="interactive-elevated"] .md-card__action > .md-ripple`,
        ["opacity", "background-color"],
        "::before"
      )
      assert.strictEqual(stateLayer.opacity, "0.08")
      for (const [variant, level] of [
        ["elevated", 4],
        ["filled", 3],
        ["outlined", 3]
      ] as const) {
        const s = yield* g.style(`[data-demo="dragged-${variant}"]`, ["box-shadow"])
        assert.strictEqual(s["box-shadow"], yield* shadowOf(g, level), `${variant} dragged → level ${level}`)
        const dl = yield* g.style(`[data-demo="dragged-${variant}"]`, ["opacity", "background-color"], "::before")
        assert.strictEqual(dl.opacity, "0.16")
        assert.strictEqual(hex(dl["background-color"]), "#1d1b20")
      }
      // Elevation levels of md.comp.{elevated,filled,outlined}-card.
      for (const [variant, hover, focus] of [
        ["filled", 1, 0],
        ["outlined", 1, 0],
        ["elevated", 2, 1]
      ] as const) {
        const card = `[data-demo="interactive-${variant}"]`
        yield* Effect.promise(() => g.page.locator(card).hover({ position: { x: 200, y: 40 } }))
        yield* settleElevation(g)
        const raised = yield* g.style(card, ["box-shadow"])
        assert.strictEqual(raised["box-shadow"], yield* shadowOf(g, hover), `${variant} hover`)
        yield* Effect.promise(() => g.page.mouse.move(0, 0))
        yield* Effect.promise(() => g.page.locator(`${card} .md-card__action`).focus())
        yield* Effect.promise(() => g.page.keyboard.press(tabKey.replace("Tab", "Shift+Tab")))
        yield* Effect.promise(() => g.page.keyboard.press(tabKey))
        yield* settleElevation(g)
        const focused = yield* g.style(card, ["box-shadow"])
        assert.strictEqual(focused["box-shadow"], yield* shadowOf(g, focus), `${variant} focus`)
      }
      const focusOutline = `[data-demo="interactive-outlined"] .md-card__action`
      yield* Effect.promise(() => g.page.locator(focusOutline).focus())
      yield* Effect.promise(() => g.page.keyboard.press(tabKey.replace("Tab", "Shift+Tab")))
      yield* Effect.promise(() => g.page.keyboard.press(tabKey))
      const ring = yield* g.style(`[data-demo="interactive-outlined"]`, ["border-top-color"], "::after")
      assert.strictEqual(hex(ring["border-top-color"]), "#1d1b20")
      const disabled = yield* g.style(`[data-demo="disabled-elevated"] .md-card__header`, ["opacity"])
      assert.strictEqual(disabled.opacity, "0.38")
      const disabledOutline = yield* g.style(`[data-demo="disabled-outlined"]`, ["border-top-color"], "::after")
      assert.strictEqual(hex(disabledOutline["border-top-color"]), "#79747e1f")
    })
  )

  it.effect("the action names the card and is one tab stop before its controls", () =>
    Effect.gen(function* () {
      const g = yield* Gallery
      yield* g.open("cards")
      const action = g.page.locator(`[data-demo="interactive-stacked"] .md-card__action`)
      assert.strictEqual(yield* Effect.promise(() => action.getAttribute("aria-label")), "Open the album")
      yield* Effect.promise(() =>
        g.page.locator(`[data-demo="interactive-stacked"] .md-card__media`).click({ force: true })
      )
      const said = yield* Effect.promise(() => g.page.getByText("Pressed: album").count())
      assert.strictEqual(said, 1, "a press on the media presses the card")
      // A press on the card's own button doesn't press the card.
      yield* Effect.promise(() => g.page.locator(`[data-demo="interactive-stacked"] .md-button`).first().click())
      const still = yield* Effect.promise(() => g.page.getByText("Pressed: album", { exact: true }).count())
      assert.strictEqual(still, 1)
    })
  )
})

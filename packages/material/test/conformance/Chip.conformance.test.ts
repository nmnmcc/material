// Chips: sizes, shapes, colors and states against
// https://m3.material.io/components/chips/specs and the md.comp.chips,
// md.comp.assist-chip and md.comp.suggestion-chip tokens.
import { assert, layer } from "@effect/vitest"
import { Effect } from "effect"
import { Gallery, hex, px } from "./Gallery.ts"

const chip = (demo: string) => `[data-demo="${demo}"]`

const fresh = (g: Gallery["Service"], colorScheme: "light" | "dark" = "light") =>
  Effect.gen(function* () {
    yield* g.open("chips", { colorScheme })
    yield* Effect.promise(() => g.page.mouse.move(0, 0))
  })

// The chip's width with its label taken as 35dp wide, so fonts don't matter.
const specWidth = (g: Gallery["Service"], demo: string) =>
  Effect.gen(function* () {
    const box = yield* g.box(chip(demo))
    const label = yield* g.box(`${chip(demo)} .md-chip__label`)
    return { width: Math.round(box.width - label.width + 35), height: box.height }
  })

const waitFor = (g: Gallery["Service"], predicate: string) =>
  Effect.promise(() =>
    g.page.waitForFunction(predicate, undefined, { timeout: 2000 }).catch((e) => {
      throw new Error(`never true: ${predicate}`, { cause: e })
    })
  )

layer(Gallery.layer)("Chip conformance", (it) => {
  it.effect("widths and heights of every configuration", () =>
    Effect.gen(function* () {
      const g = yield* Gallery
      yield* fresh(g)
      const expected: ReadonlyArray<readonly [string, number]> = [
        ["assist-outlined-label", 67],
        ["assist-outlined-icon", 85],
        ["assist-outlined-favicon", 85],
        ["assist-outlined-logo", 85],
        ["assist-elevated-icon", 85],
        ["filter-outlined-label-off", 67],
        ["filter-outlined-label-on", 81],
        ["filter-outlined-icon-off", 81],
        ["filter-outlined-icon-on", 81],
        ["filter-outlined-menu", 81],
        ["filter-elevated-label-on", 81],
        ["input-label", 59],
        ["input-icon", 77],
        ["input-icon-remove", 95],
        ["input-avatar", 79],
        ["input-avatar-remove", 97],
        ["suggestion-outlined-label", 67],
        ["suggestion-outlined-icon", 85],
        ["suggestion-elevated-icon", 85],
        ["baseline-filter-off", 85],
        ["baseline-input", 103]
      ]
      for (const [demo, width] of expected) {
        assert.deepStrictEqual(yield* specWidth(g, demo), { width, height: 32 }, demo)
      }
      // Multi-action chips are at least 88dp wide.
      assert.strictEqual((yield* g.box(chip("input-label-remove"))).width, 88)
    })
  )

  it.effect("paddings, graphics and the touch target", () =>
    Effect.gen(function* () {
      const g = yield* Gallery
      yield* fresh(g)
      const box = yield* g.box(chip("assist-outlined-icon"))
      const icon = yield* g.box(`${chip("assist-outlined-icon")} .md-chip__leading`)
      const label = yield* g.box(`${chip("assist-outlined-icon")} .md-chip__label`)
      assert.deepStrictEqual([icon.width, icon.height, icon.x - box.x, icon.y - box.y], [18, 18, 8, 7])
      assert.strictEqual(label.x - (icon.x + icon.width), 8, "8dp gap")
      assert.strictEqual(Math.round(box.x + box.width - (label.x + label.width)), 16)
      const target = yield* g.box(`${chip("assist-outlined-icon")} > .md-touch-target`)
      assert.strictEqual(target.height, 48)
      assert.strictEqual(target.width, box.width)
      const favicon = yield* g.style(`${chip("assist-outlined-favicon")} .md-chip__image`, ["border-top-left-radius"])
      assert.isAtLeast(px(favicon["border-top-left-radius"]), 9, "favicons are round")
      const avatar = yield* g.box(`${chip("input-avatar")} .md-chip__avatar`)
      const avatarChip = yield* g.box(chip("input-avatar"))
      assert.deepStrictEqual([avatar.width, avatar.x - avatarChip.x, avatar.y - avatarChip.y], [24, 4, 4])
      const remove = yield* g.box(`${chip("input-label-remove")} .md-chip__remove .md-chip__icon`)
      const removable = yield* g.box(chip("input-label-remove"))
      assert.deepStrictEqual(
        [remove.width, Math.round(removable.x + removable.width - remove.x - remove.width)],
        [18, 8]
      )
      const removeTarget = yield* g.box(`${chip("input-label-remove")} .md-chip__remove > .md-touch-target`)
      assert.strictEqual(removeTarget.height, 48)
    })
  )

  it.effect("shape, type and light colors", () =>
    Effect.gen(function* () {
      const g = yield* Gallery
      yield* fresh(g)
      const s = (demo: string, inner = "") =>
        g.style(`${chip(demo)}${inner}`, [
          "background-color",
          "color",
          "border-top-left-radius",
          "box-shadow",
          "border-top-color",
          "border-top-width",
          "font-size",
          "line-height",
          "font-weight",
          "opacity"
        ])
      const assist = yield* s("assist-outlined-icon")
      assert.strictEqual(px(assist["border-top-left-radius"]), 8)
      assert.strictEqual(hex(assist.color), "#1d1b20", "assist label on-surface")
      assert.deepStrictEqual(
        [px(assist["font-size"]), px(assist["line-height"]), assist["font-weight"]],
        [14, 20, "500"]
      )
      const outline = yield* s("assist-outlined-icon", " > .md-chip__outline")
      assert.deepStrictEqual([hex(outline["border-top-color"]), px(outline["border-top-width"])], ["#cac4d0", 1])
      assert.strictEqual(hex((yield* s("assist-outlined-icon", " .md-chip__icon")).color), "#6750a4")
      const elevated = yield* s("assist-elevated-icon")
      assert.strictEqual(hex(elevated["background-color"]), "#f7f2fa")
      assert.notStrictEqual(elevated["box-shadow"], "none", "elevation 1")
      assert.strictEqual(
        hex((yield* s("assist-elevated-icon", " > .md-chip__outline"))["border-top-color"]),
        "#00000000"
      )
      assert.strictEqual(hex((yield* s("filter-outlined-label-off")).color), "#49454f")
      assert.strictEqual(hex((yield* s("filter-outlined-icon-off", " .md-chip__icon")).color), "#49454f")
      const selected = yield* s("filter-outlined-label-on")
      assert.deepStrictEqual([hex(selected["background-color"]), hex(selected.color)], ["#e8def8", "#4a4458"])
      assert.strictEqual(hex((yield* s("filter-outlined-label-on", " .md-chip__check")).color), "#4a4458")
      assert.strictEqual(
        hex((yield* s("filter-outlined-label-on", " > .md-chip__outline"))["border-top-color"]),
        "#00000000"
      )
      assert.strictEqual(hex((yield* s("input-icon", " .md-chip__icon")).color), "#49454f")
      assert.isAtLeast(px((yield* s("input-avatar"))["border-top-left-radius"]), 16, "avatar chips are pills")
      const disabled = yield* s("assist-outlined-disabled")
      assert.strictEqual(hex(disabled.color), "#1d1b2061")
      assert.strictEqual(
        hex((yield* s("assist-outlined-disabled", " > .md-chip__outline"))["border-top-color"]),
        "#1d1b201f"
      )
      assert.strictEqual(hex((yield* s("assist-elevated-disabled"))["background-color"]), "#1d1b201f")
      assert.strictEqual((yield* s("assist-elevated-disabled"))["box-shadow"], "none")
      assert.strictEqual(hex((yield* s("filter-outlined-disabled-selected"))["background-color"]), "#1d1b201a", "10%")
    })
  )

  it.effect("shapes: 12dp, a pill while selected, 8dp while pressed; baseline keeps 8dp", () =>
    Effect.gen(function* () {
      const g = yield* Gallery
      yield* fresh(g)
      const radius = (demo: string) =>
        g.style(chip(demo), ["border-top-left-radius"]).pipe(Effect.map((s) => px(s["border-top-left-radius"])))
      assert.strictEqual(yield* radius("filter-outlined-label-off"), 12)
      assert.strictEqual(yield* radius("filter-outlined-label-on"), 16)
      assert.strictEqual(yield* radius("input-icon-remove"), 12)
      assert.strictEqual(yield* radius("input-avatar"), 16)
      assert.strictEqual(yield* radius("baseline-filter-off"), 8)
      assert.strictEqual(yield* radius("baseline-input"), 8)
      for (const [demo, pressed] of [
        ["filter-outlined-label-off", 8],
        ["baseline-filter-off", 8]
      ] as const) {
        yield* Effect.promise(() => g.page.locator(chip(demo)).hover())
        yield* Effect.promise(() => g.page.mouse.down())
        yield* Effect.promise(() => g.page.waitForTimeout(100))
        assert.strictEqual(yield* radius(demo), pressed, demo)
        yield* Effect.promise(() => g.page.mouse.move(0, 0))
        yield* Effect.promise(() => g.page.mouse.up())
      }
    })
  )

  it.effect("dark colors", () =>
    Effect.gen(function* () {
      const g = yield* Gallery
      yield* fresh(g, "dark")
      const selected = yield* g.style(chip("filter-outlined-label-on"), ["background-color", "color"])
      assert.deepStrictEqual([hex(selected["background-color"]), hex(selected.color)], ["#4a4458", "#e8def8"])
      const outline = yield* g.style(`${chip("assist-outlined-label")} > .md-chip__outline`, ["border-top-color"])
      assert.strictEqual(hex(outline["border-top-color"]), "#49454f")
      const elevated = yield* g.style(chip("assist-elevated-label"), ["background-color"])
      assert.strictEqual(hex(elevated["background-color"]), "#1d1b20")
    })
  )

  it.effect("dragged: a 16% layer in an opaque container, lifted", () =>
    Effect.gen(function* () {
      const g = yield* Gallery
      yield* fresh(g)
      const level = (n: number) =>
        Effect.promise(() =>
          g.page.evaluate((step) => {
            const probe = document.body.appendChild(document.createElement("div"))
            probe.style.boxShadow = `var(--md-sys-elevation-level${step})`
            const shadow = getComputedStyle(probe).boxShadow
            probe.remove()
            return shadow
          }, n)
        )
      // The dragged layer's role at 16% over the container.
      const expected = [
        ["dragged-assist-outlined", 4, "#dad4db"],
        ["dragged-assist-elevated", 4, "#d4d0d7"],
        ["dragged-filter", 4, "#e1dbe3"],
        ["dragged-filter-selected", 4, "#cfc5de"],
        ["dragged-suggestion", 4, "#e1dbe3"],
        ["dragged-input", 4, "#e1dbe3"]
      ] as const
      for (const [demo, elevation, color] of expected) {
        const s = yield* g.style(chip(demo), ["background-color", "box-shadow"])
        assert.deepStrictEqual([hex(s["background-color"]), s["box-shadow"]], [color, yield* level(elevation)], demo)
      }
    })
  )

  it.effect("chip groups: 8dp apart, wrapped rows 48dp apart, or one scrolling row", () =>
    Effect.gen(function* () {
      const g = yield* Gallery
      yield* fresh(g)
      const boxes = yield* Effect.promise(() =>
        g.page.locator(`[data-demo="set-filter"] .md-chip`).evaluateAll((els) =>
          els.map((el) => {
            const r = el.getBoundingClientRect()
            return { x: r.x, y: r.y, right: r.right }
          })
        )
      )
      assert.strictEqual(Math.round(boxes[1]!.x - boxes[0]!.right), 8)
      const rows = [...new Set(boxes.map((b) => b.y))]
      assert.isAtLeast(rows.length, 2)
      assert.strictEqual(rows[1]! - rows[0]!, 48)
      const set = yield* g.box(`[data-demo="set-filter"] .md-chip-set`)
      assert.strictEqual(boxes[0]!.y - set.y, 8, "8dp above the first row")
      const scroll = yield* g.style(`[data-demo="set-assist"] .md-chip-set`, ["overflow-x", "flex-wrap"])
      assert.deepStrictEqual([scroll["overflow-x"], scroll["flex-wrap"]], ["auto", "nowrap"])
      const single = yield* g.box(`[data-demo="set-assist"] .md-chip-set`)
      assert.strictEqual(single.height, 48, "a 48dp row")
    })
  )

  it.effect("a filter chip toggles with a click; aria-pressed follows", () =>
    Effect.gen(function* () {
      const g = yield* Gallery
      yield* fresh(g)
      const sel = chip("filter-outlined-label-off")
      assert.strictEqual(yield* Effect.promise(() => g.page.locator(sel).getAttribute("aria-pressed")), "false")
      yield* Effect.promise(() => g.page.locator(sel).click())
      yield* waitFor(g, `document.querySelector('${sel}').getAttribute("aria-pressed") === "true"`)
      // The checkmark grows the leading slot to 18dp.
      yield* Effect.promise(() => g.page.waitForTimeout(500))
      const leading = yield* g.box(`${sel} .md-chip__leading`)
      const state = yield* Effect.promise(() =>
        g.page
          .locator(sel)
          .evaluate((el) => [
            el.getAttribute("aria-pressed"),
            el.hasAttribute("data-selected"),
            el.className,
            getComputedStyle(el.querySelector(".md-chip__leading")!).transition
          ])
      )
      assert.strictEqual(leading.width, 18, JSON.stringify(state))
    })
  )

  it.effect("a chip set is one tab stop; arrows move; Delete removes and focus moves on", () =>
    Effect.gen(function* () {
      const g = yield* Gallery
      yield* fresh(g)
      const toolbar = g.page.getByRole("toolbar", { name: "Cuisine" })
      assert.strictEqual(yield* Effect.promise(() => toolbar.count()), 1)
      const stops = yield* Effect.promise(() =>
        g.page
          .locator(`[data-demo="set-filter"] .md-chip`)
          .evaluateAll((els) => els.filter((el) => el.getAttribute("tabindex") !== "-1").length)
      )
      assert.strictEqual(stops, 1)
      yield* Effect.promise(() => g.page.getByRole("button", { name: "Italian" }).focus())
      // The toolbar moves focus with a command, a frame later: wait for it.
      const focusOn = (text: string) =>
        waitFor(g, `document.activeElement?.textContent.includes(${JSON.stringify(text)})`)
      yield* Effect.promise(() => g.page.keyboard.press("ArrowRight"))
      yield* focusOn("Japanese")
      yield* Effect.promise(() => g.page.keyboard.press("End"))
      yield* focusOn("French")
      yield* Effect.promise(() => g.page.keyboard.press("Space"))
      yield* waitFor(
        g,
        `[...document.querySelectorAll('[data-demo="set-filter"] .md-chip')].at(-1).getAttribute("aria-pressed") === "true"`
      )

      yield* Effect.promise(() => g.page.getByRole("button", { name: "Remove Ada" }).focus())
      yield* Effect.promise(() => g.page.keyboard.press("Delete"))
      yield* waitFor(g, `!document.querySelector('[aria-label="Remove Ada"]')`)
      yield* waitFor(g, `document.activeElement?.getAttribute("aria-label") === "Remove Grace"`)
      yield* Effect.promise(() => g.page.keyboard.press("End"))
      yield* waitFor(g, `document.activeElement?.getAttribute("aria-label") === "Remove Edsger"`)
      yield* Effect.promise(() => g.page.keyboard.press("Enter"))
      yield* waitFor(g, `!document.querySelector('[aria-label="Remove Edsger"]')`)
      // The last one removed: focus goes back.
      yield* waitFor(g, `document.activeElement?.getAttribute("aria-label") === "Remove Alan"`)
    })
  )

  it.effect("an input chip: Backspace removes it, the remove button is named", () =>
    Effect.gen(function* () {
      const g = yield* Gallery
      yield* fresh(g)
      const remove = g.page.locator(`${chip("input-icon-remove")} .md-chip__remove`)
      assert.strictEqual(yield* Effect.promise(() => remove.getAttribute("aria-label")), "Remove Label")
      yield* Effect.promise(() => g.page.locator(`${chip("input-icon-remove")} .md-chip__primary`).focus())
      yield* Effect.promise(() => g.page.keyboard.press("Backspace"))
      yield* waitFor(g, `!document.querySelector('[data-demo="input-icon-remove"]')`)
    })
  )
})

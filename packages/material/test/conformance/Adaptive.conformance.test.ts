// Adaptive layouts at each breakpoint against
// https://m3.material.io/foundations/layout/breakpoints (navigation, margins,
// spacer, fixed and split panes, swappable components),
// .../canonical-examples/list-detail, .../canonical-examples/supporting-pane,
// .../canonical-examples/feed and .../scaffold (focus follows the panes),
// https://m3.material.io/components/cards/specs (8dp between cards),
// https://m3.material.io/components/dialogs/guidelines (full-screen in compact only),
// https://m3.material.io/foundations/layout/scaffold (drag handle, persistent
// and temporary resizing, the third pane) and Compose's height classes,
// postures and back handling, which the breakpoints and list-detail pages link.
import { assert, layer } from "@effect/vitest"
import { Effect } from "effect"
import { engine, Gallery } from "./Gallery.ts"

const suite = `[data-demo="navigation-suite"]`
const bar = `[data-demo="navigation-suite-bar"]`
const supporting = `[data-demo="supporting-pane"]`
const feed = `[data-demo="feed"]`

/** The class of the focused element, and of its closest pane. */
const focused = Effect.gen(function* () {
  const g = yield* Gallery
  return yield* Effect.promise(() =>
    g.page.evaluate(() => document.activeElement?.closest(".md-list-detail-pane-scaffold__pane")?.className ?? "none")
  )
})

/** Opens the adaptive demo in a window `width` by `height`; the Gallery's 1440 x 1000 comes back after. */
const openAt = (width: number, height = 1000) =>
  Effect.gen(function* () {
    const g = yield* Gallery
    yield* Effect.promise(() => g.page.setViewportSize({ width, height }))
    yield* g.open("adaptive")
    return g
  })

const restore = Effect.gen(function* () {
  const g = yield* Gallery
  yield* Effect.promise(() => g.page.setViewportSize({ width: 1440, height: 1000 }))
})

const round = (n: number) => Math.round(n * 20) / 20

/** The border box of `selector`, to 0.05dp: engines lay out in fractions of a pixel. */
const box = (selector: string) =>
  Effect.gen(function* () {
    const g = yield* Gallery
    const b = yield* g.box(selector)
    return { x: round(b.x), y: round(b.y), width: round(b.width), height: round(b.height) }
  })

const visible = (selector: string) =>
  Effect.gen(function* () {
    const g = yield* Gallery
    return yield* Effect.promise(() => g.page.locator(selector).first().isVisible())
  })

const attribute = (selector: string, name: string) =>
  Effect.gen(function* () {
    const g = yield* Gallery
    return yield* Effect.promise(() => g.page.locator(selector).first().getAttribute(name))
  })

layer(Gallery.layer)("Adaptive conformance", (it) => {
  it.effect("compact: a bar of vertical items, a medium FAB 16dp above it, one pane in 16dp margins", () =>
    Effect.gen(function* () {
      const g = yield* openAt(400)
      assert.isFalse(yield* visible(`${suite} .md-navigation-rail`), "no rail")
      const frame = yield* box(suite)
      const barBox = yield* box(`${suite} .md-navigation-bar`)
      assert.strictEqual(barBox.height, 64)
      assert.strictEqual(barBox.y + barBox.height, frame.y + frame.height - 1, "bar at the bottom")
      const barClass = yield* Effect.promise(() => g.page.locator(`${suite} .md-navigation-bar`).getAttribute("class"))
      assert.include(barClass, "md-navigation-bar--vertical")
      const fab = yield* box(`${suite} .md-navigation-suite-scaffold__fab .md-fab`)
      assert.deepStrictEqual([fab.width, fab.height], [80, 80], "medium FAB")
      assert.strictEqual(frame.x + frame.width - 1 - (fab.x + fab.width), 16, "16dp from the end")
      assert.strictEqual(barBox.y - (fab.y + fab.height), 16, "16dp above the bar")
      const content = yield* box(`${suite} .md-navigation-suite-scaffold__content`)
      const list = yield* box(`${suite} .md-list-detail-pane-scaffold__list`)
      assert.strictEqual(list.x - content.x, 16, "16dp margin")
      assert.strictEqual(content.x + content.width - (list.x + list.width), 16, "16dp margin")
      assert.isFalse(yield* visible(`${suite} .md-list-detail-pane-scaffold__detail`), "one pane")
      yield* restore
    })
  )

  it.effect("compact: a selected item shows its detail alone, with a back action", () =>
    Effect.gen(function* () {
      const g = yield* openAt(400)
      yield* Effect.promise(() => g.page.locator(`${suite} .md-list-detail-pane-scaffold__list button`).first().click())
      yield* g.frames()
      assert.isFalse(yield* visible(`${suite} .md-list-detail-pane-scaffold__list`))
      assert.isTrue(yield* visible(`${suite} .md-list-detail-pane-scaffold__detail`))
      assert.isTrue(yield* visible(`${suite} button[aria-label="Back"]`))
      yield* restore
    })
  )

  it.effect("compact: focus moves to the pane that replaces the other, and back", () =>
    Effect.gen(function* () {
      const g = yield* openAt(400)
      yield* Effect.promise(() => g.page.locator(`${suite} .md-list-detail-pane-scaffold__list button`).first().focus())
      yield* Effect.promise(() => g.page.keyboard.press("Enter"))
      yield* g.frames()
      assert.include(yield* focused, "md-list-detail-pane-scaffold__detail", "to the detail")
      yield* Effect.promise(() => g.page.locator(`${suite} button[aria-label="Back"]`).click())
      yield* g.frames()
      assert.include(yield* focused, "md-list-detail-pane-scaffold__list", "back to the list")
      yield* restore
    })
  )

  it.effect("medium: a 96dp collapsed rail and no bar, or a bar of horizontal items; one pane in 24dp margins", () =>
    Effect.gen(function* () {
      const g = yield* openAt(700)
      assert.isFalse(yield* visible(`${suite} .md-navigation-bar`), "no bar beside the rail")
      assert.isFalse(yield* visible(`${suite} .md-navigation-suite-scaffold__fab`), "the FAB is in the rail")
      const rail = yield* box(`${suite} .md-navigation-rail`)
      assert.strictEqual(rail.width, 96)
      const content = yield* box(`${suite} .md-navigation-suite-scaffold__content`)
      const list = yield* box(`${suite} .md-list-detail-pane-scaffold__list`)
      assert.strictEqual(list.x - content.x, 24)
      assert.isFalse(yield* visible(`${suite} .md-list-detail-pane-scaffold__detail`), "one pane")
      assert.isFalse(yield* visible(`${bar} .md-navigation-rail`), "no rail beside the bar")
      const barClass = yield* Effect.promise(() => g.page.locator(`${bar} .md-navigation-bar`).getAttribute("class"))
      assert.include(barClass, "md-navigation-bar--horizontal")
      yield* restore
    })
  )

  it.effect("medium split: two panes of 50% each under a bar, 24dp apart and from the edges", () =>
    Effect.gen(function* () {
      yield* openAt(700)
      const content = yield* box(`${bar} .md-navigation-suite-scaffold__content`)
      const list = yield* box(`${bar} .md-list-detail-pane-scaffold__list`)
      const detail = yield* box(`${bar} .md-list-detail-pane-scaffold__detail`)
      assert.strictEqual(list.width, detail.width, "equal panes")
      assert.strictEqual(list.x - content.x, 24)
      assert.strictEqual(detail.x - (list.x + list.width), 24)
      assert.strictEqual(content.x + content.width - (detail.x + detail.width), 24)
      yield* restore
    })
  )

  it.effect("medium: the menu expands the rail over the page in a modal", () =>
    Effect.gen(function* () {
      const g = yield* openAt(700)
      const before = yield* box(`${suite} .md-navigation-suite-scaffold__content`)
      yield* Effect.promise(() => g.page.locator(`${suite} .md-navigation-rail__menu`).click())
      yield* g.settle()
      assert.isTrue(yield* visible(`[role="dialog"][aria-label="Mail"]`))
      const after = yield* box(`${suite} .md-navigation-suite-scaffold__content`)
      assert.strictEqual(after.width, before.width, "the page keeps its width under the modal")
      yield* Effect.promise(() => g.page.keyboard.press("Escape"))
      yield* g.settle()
      yield* restore
    })
  )

  it.effect("expanded: the menu expands the rail beside the page, which narrows", () =>
    Effect.gen(function* () {
      const g = yield* openAt(1000)
      assert.isFalse(yield* visible(`${suite} .md-navigation-bar`))
      const before = yield* box(`${suite} .md-navigation-suite-scaffold__content`)
      yield* Effect.promise(() => g.page.locator(`${suite} .md-navigation-rail__menu`).click())
      yield* g.settle()
      assert.isFalse(yield* visible(`[role="dialog"][aria-label="Mail"]`), "standard, not modal")
      const rail = yield* box(`${suite} .md-navigation-rail[data-expanded]`)
      const after = yield* box(`${suite} .md-navigation-suite-scaffold__content`)
      assert.strictEqual(after.x, rail.x + rail.width, "the page starts where the rail ends")
      assert.isBelow(after.width, before.width)
      yield* Effect.promise(() => g.page.locator(`${suite} .md-navigation-rail__menu`).click())
      yield* g.settle()
      yield* restore
    })
  )

  it.effect("extra-large: with expandFrom the rail is expanded from the first frame, and standard", () =>
    Effect.gen(function* () {
      yield* openAt(1700)
      assert.isTrue(yield* visible(`${suite} .md-navigation-rail[data-expanded]`))
      assert.isFalse(yield* visible(`[role="dialog"][aria-label="Mail"]`), "standard, not modal")
      const rail = yield* box(`${suite} .md-navigation-rail`)
      const content = yield* box(`${suite} .md-navigation-suite-scaffold__content`)
      assert.strictEqual(content.x, rail.x + rail.width)
      yield* restore
    })
  )

  for (const width of [400, 700, 1000, 1300]) {
    it.effect(`${width}dp: the feed has as many columns of 240dp or more as fit, 8dp apart, in the margins`, () =>
      Effect.gen(function* () {
        const g = yield* openAt(width)
        const grid = yield* box(`${feed} .md-feed-layout`)
        const margin = width < 600 ? 16 : 24
        // One column in compact windows; elsewhere every 240dp column and its 8dp gap that fit.
        const expected = width < 600 ? 1 : Math.min(5, Math.floor((grid.width - 2 * margin + 8) / (240 + 8)))
        const xs = yield* Effect.promise(() =>
          g.page.locator(`${feed} .md-card`).evaluateAll((cards) => cards.map((card) => card.getBoundingClientRect().x))
        )
        assert.strictEqual(new Set(xs.map((x) => Math.round(x))).size, expected, "columns")
        const first = yield* box(`${feed} .md-card`)
        assert.strictEqual(first.x - grid.x, margin, "margin")
        if (expected > 1) {
          assert.isAtLeast(first.width, 240)
          const second = yield* box(`${feed} .md-card >> nth=1`)
          assert.strictEqual(second.x - (first.x + first.width), 8, "8dp between cards")
        }
        yield* restore
      })
    )
  }

  it.effect("the menu is a bottom sheet in compact windows and a menu from medium up", () =>
    Effect.gen(function* () {
      for (const [width, role] of [
        [400, "dialog"],
        [1000, "menu"]
      ] as const) {
        const g = yield* openAt(width)
        yield* Effect.promise(() => g.page.locator(`[data-demo="menu"] button`).first().click())
        yield* g.settle()
        const popup = role === "dialog" ? `.md-bottom-sheet` : `.md-menu[role="menu"]`
        assert.isTrue(yield* visible(popup), `${width}dp: ${role}`)
        yield* Effect.promise(() => g.page.keyboard.press("Escape"))
        yield* g.settle()
        assert.isFalse(yield* visible(popup), "Escape closes it")
      }
      yield* restore
    })
  )

  for (const [width, fixed] of [
    [1000, 360],
    [1300, 412],
    [1700, 412]
  ] as const) {
    it.effect(`${width}dp: two panes, a ${fixed}dp list, a 24dp spacer and 24dp margins`, () =>
      Effect.gen(function* () {
        yield* openAt(width)
        const content = yield* box(`${suite} .md-navigation-suite-scaffold__content`)
        const list = yield* box(`${suite} .md-list-detail-pane-scaffold__list`)
        const detail = yield* box(`${suite} .md-list-detail-pane-scaffold__detail`)
        assert.strictEqual(list.width, fixed)
        assert.strictEqual(list.x - content.x, 24, "leading margin")
        assert.strictEqual(detail.x - (list.x + list.width), 24, "spacer")
        assert.strictEqual(content.x + content.width - (detail.x + detail.width), 24, "trailing margin")
        assert.isFalse(yield* visible(`${suite} button[aria-label="Back"]`), "no back action beside the list")
        const main = yield* box(`${supporting} .md-supporting-pane-scaffold__main`)
        const side = yield* box(`${supporting} .md-supporting-pane-scaffold__supporting`)
        assert.strictEqual(side.width, fixed, "fixed supporting pane")
        assert.strictEqual(side.x - (main.x + main.width), 24, "spacer")
        assert.strictEqual(side.y, main.y, "beside the main pane")
        yield* restore
      })
    )
  }

  it.effect("compact and medium: the supporting pane is below the main pane, as wide", () =>
    Effect.gen(function* () {
      for (const width of [400, 700]) {
        yield* openAt(width)
        const main = yield* box(`${supporting} .md-supporting-pane-scaffold__main`)
        const side = yield* box(`${supporting} .md-supporting-pane-scaffold__supporting`)
        assert.strictEqual(side.x, main.x)
        assert.strictEqual(side.width, main.width)
        assert.strictEqual(side.y - (main.y + main.height), 24, "spacer")
      }
      yield* restore
    })
  )

  it.effect("the dialog is full-screen in compact windows and basic from medium up", () =>
    Effect.gen(function* () {
      for (const [width, variant] of [
        [400, "full-screen"],
        [700, "basic"],
        [1300, "basic"]
      ] as const) {
        const g = yield* openAt(width)
        yield* Effect.promise(() => g.page.locator(`[data-demo="open-dialog"]`).click())
        yield* g.settle()
        assert.isTrue(yield* visible(`.md-dialog--${variant}`), `${width}dp: ${variant}`)
        if (variant === "full-screen") {
          const dialog = yield* box(`.md-dialog--full-screen`)
          assert.deepStrictEqual([dialog.width, dialog.height], [width, 1000])
        }
        yield* Effect.promise(() => g.page.keyboard.press("Escape"))
        yield* g.settle()
      }
      yield* restore
    })
  )

  const handle = `${suite} .md-pane-drag-handle`
  const list = `${suite} .md-list-detail-pane-scaffold__list`
  const detail = `${suite} .md-list-detail-pane-scaffold__detail`
  const extra = `${suite} .md-list-detail-pane-scaffold__extra`
  /**
   * Drags the handle by `dx`: slowly, in ten moves a frame apart, holding still
   * before the release; or flung, in one move.
   */
  const drag = (dx: number, fling: boolean) =>
    Effect.gen(function* () {
      const g = yield* Gallery
      yield* Effect.promise(() => g.page.locator(handle).first().scrollIntoViewIfNeeded())
      const at = yield* box(handle)
      const y = at.y + at.height / 2
      let x = at.x + at.width / 2
      yield* Effect.promise(async () => {
        await g.page.mouse.move(x, y)
        await g.page.mouse.down()
        const steps = fling ? 1 : 10
        for (let step = 1; step <= steps; step++) await g.page.mouse.move((x += dx / steps), y)
        if (!fling) await g.page.waitForTimeout(120)
        await g.page.mouse.up()
      })
      yield* g.frames()
    })

  it.effect("a window under 480dp high: a bar of horizontal items in place of the rail, and a full-screen dialog", () =>
    Effect.gen(function* () {
      const g = yield* openAt(1000, 420)
      assert.isFalse(yield* visible(`${suite} .md-navigation-rail`), "no rail")
      assert.isTrue(yield* visible(`${suite} .md-navigation-bar`), "a bar")
      assert.include(yield* attribute(`${suite} .md-navigation-bar`, "class"), "md-navigation-bar--horizontal")
      yield* Effect.promise(() => g.page.locator(`[data-demo="open-dialog"]`).click())
      yield* g.settle()
      assert.isTrue(yield* visible(`.md-dialog--full-screen`), "full-screen")
      yield* Effect.promise(() => g.page.keyboard.press("Escape"))
      yield* g.settle()
      yield* restore
    })
  )

  it.effect("the drag handle: a 24dp spacer and a vertical separator valued by the list's share", () =>
    Effect.gen(function* () {
      yield* openAt(1000)
      const at = yield* box(handle)
      const listBox = yield* box(list)
      const detailBox = yield* box(detail)
      assert.strictEqual(at.width, 24)
      assert.strictEqual(at.x, listBox.x + listBox.width, "after the list")
      assert.strictEqual(detailBox.x, at.x + at.width, "before the detail")
      assert.strictEqual(yield* attribute(handle, "role"), "separator")
      assert.strictEqual(yield* attribute(handle, "aria-orientation"), "vertical")
      assert.strictEqual(yield* attribute(handle, "aria-valuetext"), "Current pane split, 360 DPs from start")
      const pill = yield* (yield* Gallery).style(handle, ["width", "height"], "::after")
      assert.deepStrictEqual([pill.width, pill.height], ["4px", "48px"], "DragHandleTokens: 4 x 48dp")
      yield* restore
    })
  )

  it.effect("released, the panes snap to the nearest width; a fling, to the next in its direction", () =>
    Effect.gen(function* () {
      yield* openAt(1000)
      // 360dp, dragged to about 395dp and held: 412dp is the nearest.
      yield* drag(35, false)
      assert.strictEqual((yield* box(list)).width, 412)
      assert.strictEqual(yield* attribute(handle, "aria-valuetext"), "Current pane split, 412 DPs from start")
      // From 412dp, a short fling towards the start: 360dp, though 412dp is nearer.
      yield* drag(-12, true)
      assert.strictEqual((yield* box(list)).width, 360)
      // And towards the end: 412dp, though 360dp is nearer.
      yield* drag(12, true)
      assert.strictEqual((yield* box(list)).width, 412)
      yield* restore
    })
  )

  it.effect("a tap moves to the next wider width, and the keys step through them", () =>
    Effect.gen(function* () {
      const g = yield* openAt(1000)
      yield* Effect.promise(() => g.page.locator(handle).click())
      yield* g.frames()
      assert.strictEqual((yield* box(list)).width, 412, "tapped: 360 to 412dp")
      yield* Effect.promise(() => g.page.keyboard.press("ArrowLeft"))
      yield* g.frames()
      assert.strictEqual((yield* box(list)).width, 360, "ArrowLeft: back to 360dp")
      // Home collapses the list: the detail takes the whole width.
      yield* Effect.promise(() => g.page.keyboard.press("Home"))
      yield* g.frames()
      assert.isFalse(yield* visible(list), "collapsed")
      const content = yield* box(`${suite} .md-list-detail-pane-scaffold`)
      assert.strictEqual((yield* box(detail)).width, content.width - 48, "full width")
      yield* Effect.promise(() => g.page.keyboard.press("End"))
      yield* g.frames()
      assert.isFalse(yield* visible(detail), "the list over the whole width")
      // The width persists across breakpoints, as the site asks for list-detail.
      yield* Effect.promise(() => g.page.setViewportSize({ width: 1300, height: 1000 }))
      yield* g.frames()
      assert.isFalse(yield* visible(detail), "still the list over the whole width")
      yield* Effect.promise(() => g.page.keyboard.press("Home"))
      yield* g.frames()
      yield* restore
    })
  )

  it.effect("the supporting pane's width is temporary: it comes back once the panes stack and return", () =>
    Effect.gen(function* () {
      const g = yield* openAt(1000)
      const supportingHandle = `${supporting} .md-pane-drag-handle`
      yield* Effect.promise(() => g.page.locator(supportingHandle).focus())
      yield* Effect.promise(() => g.page.keyboard.press("Home"))
      yield* g.frames()
      assert.notStrictEqual((yield* box(`${supporting} .md-supporting-pane-scaffold__supporting`)).width, 360)
      yield* Effect.promise(() => g.page.setViewportSize({ width: 700, height: 1000 }))
      yield* g.frames()
      yield* Effect.promise(() => g.page.setViewportSize({ width: 1000, height: 1000 }))
      yield* g.frames()
      assert.strictEqual((yield* box(`${supporting} .md-supporting-pane-scaffold__supporting`)).width, 360)
      yield* restore
    })
  )

  it.effect("extra-large: the third pane is a standard side sheet beside the list and the detail", () =>
    Effect.gen(function* () {
      const g = yield* openAt(1700)
      yield* Effect.promise(() => g.page.locator(`${list} button`).first().click())
      yield* g.frames()
      yield* Effect.promise(() => g.page.locator(`${detail} button[aria-label="Details"]`).click())
      yield* g.settle()
      const listBox = yield* box(list)
      const detailBox = yield* box(detail)
      const sheet = yield* box(`${extra} .md-side-sheet`)
      assert.strictEqual(listBox.width, 412)
      assert.isTrue(yield* visible(detail))
      assert.strictEqual(sheet.x, detailBox.x + detailBox.width + 24, "24dp after the detail")
      assert.isAtMost(sheet.width, 400, "at most 400dp")
      assert.isFalse(yield* visible(`.md-side-sheet__scrim`), "standard, not modal")
      yield* restore
    })
  )

  it.effect("expanded: the third pane takes the list's place, 360dp wide, and back closes it", () =>
    Effect.gen(function* () {
      const g = yield* openAt(1000)
      yield* Effect.promise(() => g.page.locator(`${list} button`).first().click())
      yield* g.frames()
      yield* Effect.promise(() => g.page.locator(`${detail} button[aria-label="Details"]`).click())
      yield* g.frames()
      assert.isFalse(yield* visible(list))
      assert.strictEqual((yield* box(extra)).width, 360)
      yield* Effect.promise(() => g.page.goBack({ waitUntil: "commit" }))
      yield* g.frames()
      assert.isFalse(yield* visible(extra), "back closes it")
      assert.isTrue(yield* visible(list), "and the list returns")
      yield* restore
    })
  )

  it.effect("compact: the browser's back and a close request leave the detail for the list", () =>
    Effect.gen(function* () {
      const g = yield* openAt(400)
      // The pane's entry is the current one while the detail shows alone.
      const entered = g.until(() => JSON.stringify(history.state ?? {}).includes("md-pane-back"))
      const left = g.until((selector) => document.querySelector(selector)?.checkVisibility() === true, list)
      const open = Effect.gen(function* () {
        yield* Effect.promise(() => g.page.locator(`${list} button`).first().click())
        yield* entered
        assert.isTrue(yield* visible(detail))
      })
      yield* open
      yield* Effect.promise(() => g.page.goBack({ waitUntil: "commit" }))
      yield* left
      yield* g.frames()
      assert.isTrue(yield* visible(list), "back")
      assert.include(yield* focused, "md-list-detail-pane-scaffold__list", "focus returns to the list")
      yield* open
      yield* Effect.promise(() => g.page.keyboard.press("Escape"))
      yield* left
      yield* g.frames()
      assert.isTrue(yield* visible(list), "Escape")
      // The back action takes away the entry it added, so none leads nowhere.
      yield* open
      const [before, entry] = yield* Effect.promise(() =>
        g.page.evaluate(() => [history.length, JSON.stringify(history.state)] as const)
      )
      yield* Effect.promise(() => g.page.locator(`${suite} button[aria-label="Back"]`).click())
      yield* left
      yield* g.until((pushed) => JSON.stringify(history.state) !== pushed, entry)
      assert.strictEqual(yield* Effect.promise(() => g.page.evaluate(() => history.length)), before, "none added")
      yield* restore
    })
  )

  it.effect("on a foldable, a vertical hinge splits the panes and the tabletop posture takes a bar", () =>
    Effect.gen(function* () {
      const browser = yield* engine
      // Only Chromium emulates display features and device posture.
      if (browser.name() !== "chromium") return
      const g = yield* openAt(1000, 800)
      const cdp = yield* Effect.promise(() => g.page.context().newCDPSession(g.page))
      const fold = (orientation: "vertical" | "horizontal", offset: number, maskLength: number) =>
        Effect.promise(() =>
          cdp.send("Emulation.setDeviceMetricsOverride", {
            width: 1000,
            height: 800,
            deviceScaleFactor: 1,
            mobile: false,
            displayFeature: { orientation, offset, maskLength }
          })
        )
      yield* fold("vertical", 500, 20)
      yield* g.until(() => matchMedia("(horizontal-viewport-segments: 2)").matches)
      yield* g.frames()
      const listBox = yield* box(list)
      const detailBox = yield* box(detail)
      assert.strictEqual(listBox.x + listBox.width, 500, "the list ends at the hinge")
      assert.isAtLeast(detailBox.x, 520, "the detail starts after it")
      yield* fold("horizontal", 400, 0)
      yield* Effect.promise(() => cdp.send("Emulation.setDevicePostureOverride", { posture: { type: "folded" } }))
      yield* g.until(() => matchMedia("(vertical-viewport-segments: 2)").matches)
      yield* g.frames()
      assert.strictEqual(yield* attribute(`${suite} .md-navigation-suite-scaffold`, "data-posture"), "tabletop")
      assert.isTrue(yield* visible(`${suite} .md-navigation-bar`), "a bar")
      assert.isFalse(yield* visible(`${suite} .md-navigation-rail`), "no rail")
      yield* Effect.promise(() => cdp.send("Emulation.clearDevicePostureOverride"))
      yield* Effect.promise(() => cdp.send("Emulation.clearDeviceMetricsOverride"))
      yield* Effect.promise(() => cdp.detach())
      yield* restore
    })
  )
})

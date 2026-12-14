// Dialogs: sizes, spacing, type and colour roles.
// https://m3.material.io/components/dialogs/specs and md.comp.dialog, md.comp.full-screen-dialog tokens.
import { assert, layer } from "@effect/vitest"
import { Effect } from "effect"
import { Gallery, navigate, type GalleryPage, hex, px, settleMotion } from "./Gallery.ts"

const popup = ".md-dialog:not([data-ending-style])"

/** Opens the dialogs page afresh, presses a trigger and waits for the open motion to settle. */
const openDialog = Effect.fnUntraced(function* (which: string, colorScheme: "light" | "dark" = "light") {
  const g = yield* Gallery
  yield* g.open("dialogs", { colorScheme })
  yield* Effect.promise(async () => {
    await navigate(g.page)
    await g.page.locator(`[data-demo="open-${which}"]`).click()
    await g.page.locator(`${popup}:not([data-starting-style])`).first().waitFor()
    await settleMotion(g.page)
  })
  return g
})

const log = (g: GalleryPage) => Effect.promise(() => g.page.locator(`[data-demo="log"]`).textContent())

layer(Gallery.layer)("Dialog conformance", (it) => {
  it.effect("a basic dialog has the specified container, type and spacing", () =>
    Effect.gen(function* () {
      const g = yield* openDialog("basic")
      const s = yield* g.style(popup, ["background-color", "border-top-left-radius", "box-shadow"], "::before")
      assert.strictEqual(hex(s["background-color"]), "#ece6f0", "surface container high")
      assert.strictEqual(px(s["border-top-left-radius"]), 28)
      assert.notStrictEqual(s["box-shadow"], "none", "elevation level 3")
      const size = yield* g.style(popup, ["min-width"])
      assert.strictEqual(px(size["min-width"]), 280)
      const role = yield* Effect.promise(() => g.page.locator(popup).first().getAttribute("role"))
      assert.strictEqual(role, "alertdialog", "basic dialogs are alert dialogs on the web")
      const dialog = yield* g.box(popup)
      assert.isAtLeast(dialog.width, 280)
      assert.isAtMost(dialog.width, 560)

      const headline = yield* g.box(`${popup} .md-dialog__headline`)
      assert.strictEqual(headline.x - dialog.x, 24, "headline inset")
      assert.strictEqual(headline.y - dialog.y, 24, "headline top")
      assert.strictEqual(headline.width, dialog.width - 48)
      const h = yield* g.style(`${popup} .md-dialog__headline`, ["font-size", "line-height", "color", "font-weight"])
      assert.strictEqual(px(h["font-size"]), 24)
      assert.strictEqual(px(h["line-height"]), 32)
      assert.strictEqual(hex(h.color), "#1d1b20")

      const text = yield* g.box(`${popup} .md-dialog__supporting-text`)
      assert.strictEqual(text.y - (headline.y + headline.height), 16, "headline to supporting text")
      const t = yield* g.style(`${popup} .md-dialog__supporting-text`, ["font-size", "line-height", "color"])
      assert.strictEqual(px(t["font-size"]), 14)
      assert.strictEqual(px(t["line-height"]), 20)
      assert.strictEqual(hex(t.color), "#49454f")

      const buttons = yield* Effect.promise(() =>
        g.page.locator(`${popup} .md-dialog__actions .md-button`).evaluateAll((els) =>
          els.map((el) => {
            const b = el.getBoundingClientRect()
            return { x: b.x, y: b.y, width: b.width, height: b.height }
          })
        )
      )
      assert.strictEqual(buttons.length, 2)
      const [first, last] = [buttons[0]!, buttons[1]!]
      assert.strictEqual(last.height, 40, "small text buttons")
      assert.closeTo(last.x - (first.x + first.width), 8, 0.01, "gap between actions")
      assert.closeTo(dialog.x + dialog.width - (last.x + last.width), 24, 0.01, "actions end inset")
      assert.closeTo(dialog.y + dialog.height - (last.y + last.height), 24, 0.01, "actions bottom inset")
      assert.strictEqual(last.y - (text.y + text.height), 24, "supporting text to actions")
    })
  )

  it.effect("the scrim is the scrim color at 32%", () =>
    Effect.gen(function* () {
      const g = yield* openDialog("basic")
      const s = yield* g.style(".md-dialog__scrim", ["background-color", "opacity", "position"])
      assert.strictEqual(hex(s["background-color"]), "#00000052")
      assert.strictEqual(Number(s.opacity), 1)
      assert.strictEqual(s.position, "fixed")
    })
  )

  it.effect("a hero icon centers the icon and the headline, not the supporting text", () =>
    Effect.gen(function* () {
      const g = yield* openDialog("hero")
      const dialog = yield* g.box(popup)
      const icon = yield* g.box(`${popup} .md-dialog__icon`)
      assert.strictEqual(icon.width, 24)
      assert.strictEqual(icon.y - dialog.y, 24)
      assert.closeTo(icon.x + icon.width / 2, dialog.x + dialog.width / 2, 0.5)
      const headline = yield* g.box(`${popup} .md-dialog__headline`)
      assert.strictEqual(headline.y - (icon.y + icon.height), 16, "icon to headline")
      const h = yield* g.style(`${popup} .md-dialog__headline`, ["text-align"])
      assert.strictEqual(h["text-align"], "center")
      const t = yield* g.style(`${popup} .md-dialog__supporting-text`, ["text-align"])
      assert.strictEqual(t["text-align"], "start")
      const i = yield* g.style(`${popup} .md-dialog__icon`, ["color"])
      assert.strictEqual(hex(i.color), "#625b71", "secondary")
    })
  )

  it.effect("a list dialog's list spans the width, 24dp under the text and above the actions", () =>
    Effect.gen(function* () {
      const g = yield* openDialog("list")
      const dialog = yield* g.box(popup)
      const text = yield* g.box(`${popup} .md-dialog__supporting-text`)
      const list = yield* g.box(`${popup} .md-dialog__scroller > [role="list"]`)
      assert.strictEqual(list.x, dialog.x)
      assert.strictEqual(list.width, dialog.width)
      assert.strictEqual(list.y - (text.y + text.height), 24)
      const action = yield* g.box(`${popup} .md-dialog__actions .md-button`)
      assert.strictEqual(action.y - (list.y + list.height), 24)
      const s = yield* g.style(`${popup} .md-dialog__body`, ["opacity"], "::before")
      assert.strictEqual(Number(s.opacity), 0, "no divider while nothing scrolls")
    })
  )

  it.effect("a scrollable list dialog stops at 560dp and shows dividers while content is hidden", () =>
    Effect.gen(function* () {
      const g = yield* openDialog("scrollable")
      const dialog = yield* g.box(popup)
      assert.strictEqual(dialog.height, 560)
      const body = `${popup} .md-dialog__body`
      const atTop = yield* g.style(body, ["opacity"], "::before")
      const more = yield* g.style(body, ["opacity", "background-color", "height"], "::after")
      assert.strictEqual(Number(atTop.opacity), 0, "top divider hidden at the start")
      assert.strictEqual(Number(more.opacity), 1, "bottom divider while more is below")
      assert.strictEqual(hex(more["background-color"]), "#79747e", "outline")
      assert.strictEqual(px(more.height), 1)
      yield* Effect.promise(async () => {
        await g.page.locator(`${popup} .md-dialog__scroller`).evaluate((el) => el.scrollTo(0, el.scrollHeight))
        await settleMotion(g.page)
      })
      const top = yield* g.style(body, ["opacity"], "::before")
      const end = yield* g.style(body, ["opacity"], "::after")
      assert.strictEqual(Number(top.opacity), 1, "top divider once scrolled")
      assert.strictEqual(Number(end.opacity), 0, "no bottom divider at the end")
      // The header and actions stay in place.
      const after = yield* g.box(`${popup} .md-dialog__headline`)
      assert.strictEqual(after.y - dialog.y, 24)
    })
  )

  // The 560dp limits are maximums: in a smaller window the dialog keeps its
  // 24dp margins, wraps its text and scrolls its body.
  it.effect("a dialog fits a window narrower or shorter than 560dp, its actions in view", () =>
    Effect.gen(function* () {
      const g = yield* Gallery
      const fit = Effect.fnUntraced(function* (which: string, width: number, height: number) {
        yield* Effect.promise(() => g.page.setViewportSize({ width, height }))
        yield* openDialog(which)
        const dialog = yield* g.box(popup)
        const actions = yield* g.box(`${popup} .md-dialog__actions`)
        return [dialog.x, dialog.y, dialog.x + dialog.width, dialog.y + dialog.height, actions.y + actions.height].map(
          Math.round
        )
      })
      const narrow = yield* fit("basic", 400, 800)
      const short = yield* fit("scrollable", 1440, 480)
      yield* Effect.promise(() => g.page.setViewportSize({ width: 1440, height: 1000 }))
      const [left, , right] = narrow
      assert.deepStrictEqual([left, right], [24, 376], "24dp from each side of a 400dp window")
      const [, top, , bottom, actionsBottom] = short
      assert.deepStrictEqual([top, bottom, actionsBottom], [24, 456, 456], "24dp from the top and bottom of 480dp")
    })
  )

  it.effect("Escape asks to close and focus goes back to the trigger", () =>
    Effect.gen(function* () {
      const g = yield* openDialog("basic")
      // Reopened from the keyboard: WebKit doesn't focus a button on click.
      yield* Effect.promise(async () => {
        await g.page.keyboard.press("Escape")
        await g.page.locator(".md-dialog").waitFor({ state: "detached" })
        await g.page.locator(`[data-demo="open-basic"]`).focus()
        await g.page.keyboard.press("Enter")
        await g.page.locator(`${popup}:not([data-starting-style])`).waitFor()
      })
      const inside = yield* Effect.promise(() =>
        g.page.evaluate(() => document.activeElement?.closest(".md-dialog") !== null)
      )
      assert.isTrue(inside, "focus moves into the dialog")
      yield* Effect.promise(async () => {
        await g.page.keyboard.press("Escape")
        await g.page.locator(".md-dialog").waitFor({ state: "detached" })
      })
      assert.strictEqual(yield* log(g), "Closed on request: escape-key")
      const focused = yield* Effect.promise(() =>
        g.page.evaluate(() => document.activeElement?.getAttribute("data-demo") ?? null)
      )
      assert.strictEqual(focused, "open-basic")
    })
  )

  it.effect("Tab stays inside a modal dialog", () =>
    Effect.gen(function* () {
      const g = yield* openDialog("basic")
      const trapped = yield* Effect.promise(async () => {
        const inside: Array<boolean> = []
        for (let i = 0; i < 4; i++) {
          // Safari's Tab skips buttons; Option+Tab reaches them.
          await g.page.keyboard.press(process.env["GALLERY_BROWSER"] === "webkit" ? "Alt+Tab" : "Tab")
          inside.push(await g.page.evaluate(() => document.activeElement?.closest(".md-dialog") !== null))
        }
        return inside
      })
      assert.deepStrictEqual(trapped, [true, true, true, true])
    })
  )

  it.effect("a press on the scrim is a request the caller may refuse", () =>
    Effect.gen(function* () {
      const g = yield* openDialog("unsaved")
      yield* Effect.promise(async () => {
        await g.page.mouse.click(1420, 980)
        await settleMotion(g.page)
      })
      assert.strictEqual(yield* log(g), "Refused a close request: outside-press")
      const box = yield* g.box(popup)
      assert.isAbove(box.width, 0, "still open")
      yield* Effect.promise(async () => {
        await g.page.locator(".md-dialog__scrim").first().waitFor()
      })
    })
  )

  it.effect("an alert dialog focuses its autofocus action and ignores the scrim", () =>
    Effect.gen(function* () {
      const g = yield* openDialog("alert")
      const role = yield* Effect.promise(() => g.page.locator(popup).first().getAttribute("role"))
      assert.strictEqual(role, "alertdialog")
      const focused = yield* Effect.promise(() => g.page.evaluate(() => document.activeElement?.textContent ?? ""))
      assert.strictEqual(focused, "Cancel")
      yield* Effect.promise(async () => {
        await g.page.mouse.click(1420, 980)
        await settleMotion(g.page)
      })
      assert.strictEqual(yield* log(g), "", "no request at all")
    })
  )

  it.effect("a full-screen dialog is at most 560dp wide, full height, under a 56dp top bar", () =>
    Effect.gen(function* () {
      const g = yield* openDialog("fullScreen")
      const dialog = yield* g.box(popup)
      assert.deepStrictEqual([dialog.x, dialog.y, dialog.width, dialog.height], [440, 0, 560, 1000])
      const s = yield* g.style(popup, ["background-color", "border-top-left-radius"], "::before")
      assert.strictEqual(hex(s["background-color"]), "#fef7ff", "surface")
      assert.strictEqual(px(s["border-top-left-radius"]), 0)
      const bar = yield* g.box(`${popup} .md-dialog__top-bar`)
      assert.strictEqual(bar.height, 56)
      const icon = yield* g.box(`${popup} .md-dialog__close .md-icon`)
      assert.deepStrictEqual([icon.x - dialog.x, icon.y, icon.width], [24, 16, 24])
      const headline = yield* g.box(`${popup} .md-dialog__headline`)
      assert.strictEqual(headline.x - dialog.x, 56)
      const h = yield* g.style(`${popup} .md-dialog__headline`, ["font-size", "line-height", "color"])
      assert.strictEqual(px(h["font-size"]), 22, "title large")
      assert.strictEqual(px(h["line-height"]), 28)
      assert.strictEqual(hex(h.color), "#1d1b20")
      const action = yield* g.box(`${popup} .md-dialog__top-bar-actions .md-button`)
      assert.strictEqual(dialog.x + dialog.width - (action.x + action.width), 24)
      assert.strictEqual(action.y + action.height / 2, 28, "centered in the bar")
      yield* Effect.promise(async () => {
        await g.page.locator(`${popup} .md-dialog__scroller`).evaluate((el) => el.scrollTo(0, 80))
        await g.page.locator(`${popup} > .md-dialog__body[data-overflow-top]`).waitFor()
        await settleMotion(g.page, `${popup} .md-dialog__top-bar`)
      })
      const scrolled = yield* g.style(`${popup} .md-dialog__top-bar`, ["background-color"])
      assert.strictEqual(hex(scrolled["background-color"]), "#f3edf7", "surface container once scrolled")
    })
  )

  // https://m3.material.io/components/dialogs/specs and md.comp.full-screen-dialog.action-bar.*
  it.effect("a full-screen dialog's bottom action bar is 56dp across it, raised while content is under it", () =>
    Effect.gen(function* () {
      const g = yield* openDialog("fullScreenActionBar")
      const dialog = yield* g.box(popup)
      const bar = `${popup} .md-dialog__action-bar`
      const box = yield* g.box(bar)
      assert.deepStrictEqual(
        [box.x, box.width, box.height, box.y + box.height],
        [dialog.x, dialog.width, 56, dialog.y + dialog.height]
      )
      const s = yield* g.style(bar, ["background-color", "box-shadow"])
      assert.strictEqual(hex(s["background-color"]), "#fef7ff", "surface")
      assert.notStrictEqual(s["box-shadow"], "none", "level 2 while content is hidden under the bar")
      // The confirming action last, 24dp from the end; 8dp between the two.
      const [first, last] = yield* Effect.promise(() =>
        g.page.locator(`${bar} .md-button`).evaluateAll((els) =>
          els.map((el) => {
            const r = el.getBoundingClientRect()
            return { x: r.x, y: r.y, width: r.width, height: r.height }
          })
        )
      )
      assert.strictEqual(Math.round(dialog.x + dialog.width - (last!.x + last!.width)), 24)
      assert.strictEqual(Math.round(last!.x - (first!.x + first!.width)), 8)
      assert.strictEqual(Math.round(last!.y + last!.height / 2 - box.y), 28, "centred in the bar")
      yield* Effect.promise(async () => {
        await g.page.locator(`${popup} .md-dialog__scroller`).evaluate((el) => el.scrollTo(0, el.scrollHeight))
        await g.page.locator(`${popup} > .md-dialog__body:not([data-overflow-bottom])`).waitFor()
        await settleMotion(g.page, bar)
      })
      const end = yield* g.style(bar, ["box-shadow"])
      assert.strictEqual(end["box-shadow"], "none", "level 0 once the content ends above it")
    })
  )

  it.effect("dark colors", () =>
    Effect.gen(function* () {
      const g = yield* openDialog("hero", "dark")
      const s = yield* g.style(popup, ["background-color"], "::before")
      assert.strictEqual(hex(s["background-color"]), "#2b2930")
      const h = yield* g.style(`${popup} .md-dialog__headline`, ["color"])
      assert.strictEqual(hex(h.color), "#e6e0e9")
      const t = yield* g.style(`${popup} .md-dialog__supporting-text`, ["color"])
      assert.strictEqual(hex(t.color), "#cac4d0")
      const i = yield* g.style(`${popup} .md-dialog__icon`, ["color"])
      assert.strictEqual(hex(i.color), "#ccc2dc")
    })
  )
})

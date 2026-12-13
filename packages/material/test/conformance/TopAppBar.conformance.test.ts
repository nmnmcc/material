// TopAppBar sizes, type, slots, colors and collapse against md.comp.app-bar.* and
// md.comp.search-bar tokens. https://m3.material.io/components/app-bars/specs
import { assert, layer } from "@effect/vitest"
import { Effect } from "effect"
import { Gallery, hex, px } from "./Gallery.ts"

const bar = (demo: string) => `[data-demo="${demo}"] .md-top-app-bar__surface`
// The heading: the top row's title in a small bar, the bottom row's in a two-row bar.
const heading = (demo: string, variant: string) =>
  variant === "small" ? `${bar(demo)} .md-top-app-bar__headline` : `${bar(demo)} .md-top-app-bar__headline--expanded`

// Expanded height, title size / line height, subtitle size / line height.
const variants = {
  small: { height: 64, subtitleHeight: 64, title: [22, 28], subtitle: [12, 16] },
  medium: { height: 112, subtitleHeight: 136, title: [28, 36], subtitle: [14, 20] },
  large: { height: 120, subtitleHeight: 152, title: [36, 44], subtitle: [16, 24] }
} as const

layer(Gallery.layer)("TopAppBar conformance", (it) => {
  it.effect("heights and type of the small, medium flexible and large flexible bars", () =>
    Effect.gen(function* () {
      const g = yield* Gallery
      yield* g.open("app-bars")
      for (const [variant, spec] of Object.entries(variants)) {
        const plain = yield* g.box(bar(variant))
        assert.strictEqual(plain.height, spec.height, `${variant} height`)
        const withSubtitle = yield* g.box(bar(`${variant}-subtitle`))
        assert.strictEqual(withSubtitle.height, spec.subtitleHeight, `${variant} height with subtitle`)
        const title = yield* g.style(`${heading(`${variant}-subtitle`, variant)} > .md-top-app-bar__title`, [
          "font-size",
          "line-height",
          "color"
        ])
        assert.strictEqual(px(title["font-size"]), spec.title[0], `${variant} title size`)
        assert.strictEqual(px(title["line-height"]), spec.title[1], `${variant} title line height`)
        assert.strictEqual(hex(title.color), "#1d1b20")
        const subtitle = yield* g.style(`${heading(`${variant}-subtitle`, variant)} > .md-top-app-bar__subtitle`, [
          "font-size",
          "line-height",
          "color"
        ])
        assert.strictEqual(px(subtitle["font-size"]), spec.subtitle[0], `${variant} subtitle size`)
        assert.strictEqual(px(subtitle["line-height"]), spec.subtitle[1], `${variant} subtitle line height`)
        assert.strictEqual(hex(subtitle.color), "#49454f")
      }
    })
  )

  it.effect("slots: 48dp buttons 4dp from the edges, the small title at 56dp", () =>
    Effect.gen(function* () {
      const g = yield* Gallery
      yield* g.open("app-bars")
      const surface = yield* g.box(bar("small"))
      const navigation = yield* g.box(`${bar("small")} .md-top-app-bar__navigation`)
      // The 40dp container sits in a 48dp slot 4dp from the edge.
      assert.strictEqual(navigation.x - surface.x, 8)
      assert.strictEqual(navigation.y - surface.y, 12)
      assert.strictEqual(navigation.width, 40)
      const nav = yield* g.style(`${bar("small")} .md-top-app-bar__navigation`, ["color"])
      assert.strictEqual(hex(nav.color), "#1d1b20")
      const action = yield* g.style(`${bar("small")} .md-top-app-bar__action`, ["color"])
      assert.strictEqual(hex(action.color), "#49454f")
      const trailing = yield* g.box(`${bar("small")} .md-top-app-bar__trailing`)
      assert.strictEqual(surface.x + surface.width - (trailing.x + trailing.width), 4)
      assert.strictEqual(trailing.width, 3 * 48)
      const headline = yield* g.box(`${bar("small")} .md-top-app-bar__headline`)
      assert.strictEqual(headline.x - surface.x, 56)
      const title = yield* g.box(`${bar("small")} .md-top-app-bar__title`)
      // Centred in the 64dp row: 18dp above and below the 28dp line.
      assert.strictEqual(title.y - surface.y, 18)
      const noNav = yield* g.box(`${bar("small-no-navigation")} .md-top-app-bar__headline`)
      assert.strictEqual(noNav.x - (yield* g.box(bar("small-no-navigation"))).x, 16)
      // Two-row bars: the title 16dp from the start and 12dp from the bottom.
      const large = yield* g.box(bar("large"))
      const largeHeadline = yield* g.box(heading("large", "large"))
      assert.strictEqual(largeHeadline.x - large.x, 16)
      assert.strictEqual(large.y + large.height - (largeHeadline.y + largeHeadline.height), 12)
    })
  )

  it.effect("centered titles sit in the middle of the bar", () =>
    Effect.gen(function* () {
      const g = yield* Gallery
      yield* g.open("app-bars")
      for (const demo of ["small-center", "medium-center", "large-center"]) {
        const surface = yield* g.box(bar(demo))
        const selector = heading(demo, demo.split("-")[0]!)
        const headline = yield* g.box(selector)
        assert.strictEqual(headline.x - surface.x, surface.x + surface.width - (headline.x + headline.width), demo)
        const s = yield* g.style(selector, ["text-align"])
        assert.strictEqual(s["text-align"], "center")
      }
    })
  )

  it.effect("flat bars are surface; scrolled content fills them with surface container", () =>
    Effect.gen(function* () {
      const g = yield* Gallery
      yield* g.open("app-bars")
      const flat = yield* g.style(bar("small"), ["background-color", "box-shadow"])
      assert.strictEqual(hex(flat["background-color"]), "#fef7ff")
      assert.strictEqual(flat["box-shadow"], "none")
      const scrolled = yield* g.style(bar("small-scrolled"), ["background-color"])
      assert.strictEqual(hex(scrolled["background-color"]), "#f3edf7")
    })
  )

  it.effect("medium and large bars collapse to the small bar without moving the title sideways", () =>
    Effect.gen(function* () {
      const g = yield* Gallery
      yield* g.open("app-bars")
      for (const demo of ["medium-scrolled", "large-scrolled"]) {
        const surface = yield* g.box(bar(demo))
        assert.strictEqual(surface.height, 64, `${demo} height`)
        // The top row's title large title, shown, past the navigation slot.
        const top = yield* g.style(`${bar(demo)} .md-top-app-bar__headline`, ["opacity"])
        assert.strictEqual(Number(top.opacity), 1)
        const title = yield* g.style(`${bar(demo)} .md-top-app-bar__headline > .md-top-app-bar__title`, [
          "font-size",
          "line-height"
        ])
        assert.strictEqual(px(title["font-size"]), 22)
        assert.strictEqual(px(title["line-height"]), 28)
        const headline = yield* g.box(`${bar(demo)} .md-top-app-bar__headline`)
        assert.strictEqual(headline.x - surface.x, 56)
        // The bottom row is gone.
        const expanded = yield* g.box(`${bar(demo)} .md-top-app-bar__expanded`)
        assert.strictEqual(expanded.height, 0)
      }
      // Half way: the expanded title keeps its size and 16dp inset, half faded,
      // clipped below the top row; the small title hasn't appeared yet.
      const half = yield* g.box(bar("medium-scrolled-half"))
      assert.strictEqual(half.height, 88)
      const region = yield* g.box(`${bar("medium-scrolled-half")} .md-top-app-bar__expanded`)
      assert.strictEqual(region.y - half.y, 64)
      const expanded = yield* g.style(`${heading("medium-scrolled-half", "medium")} > .md-top-app-bar__title`, [
        "font-size"
      ])
      assert.strictEqual(px(expanded["font-size"]), 28)
      const expandedBox = yield* g.box(heading("medium-scrolled-half", "medium"))
      assert.strictEqual(expandedBox.x - half.x, 16)
      const opacity = yield* g.style(`${bar("medium-scrolled-half")} .md-top-app-bar__expanded`, ["opacity"])
      assert.strictEqual(Number(opacity.opacity), 0.5)
      const topOpacity = yield* g.style(`${bar("medium-scrolled-half")} .md-top-app-bar__headline`, ["opacity"])
      assert.isBelow(Number(topOpacity.opacity), 0.1)
    })
  )

  it.effect("the search app bar: a 56dp full-round search bar between the slots", () =>
    Effect.gen(function* () {
      const g = yield* Gallery
      yield* g.open("app-bars")
      const surface = yield* g.box(bar("search"))
      assert.strictEqual(surface.height, 64)
      const search = yield* g.box(`${bar("search")} .md-top-app-bar__search`)
      assert.strictEqual(search.height, 56)
      assert.strictEqual(search.y - surface.y, 4)
      assert.strictEqual(search.x - surface.x, 60)
      assert.strictEqual(surface.x + surface.width - (search.x + search.width), 60)
      const container = yield* g.style(`${bar("search")} .md-top-app-bar__search`, [
        "border-top-left-radius",
        "background-color"
      ])
      assert.strictEqual(px(container["border-top-left-radius"]), 9999)
      assert.strictEqual(hex(container["background-color"]), "#f3edf7")
      const s = yield* g.style(`${bar("search")} .md-top-app-bar__search-field`, [
        "color",
        "font-size",
        "line-height",
        "padding-left"
      ])
      assert.strictEqual(hex(s.color), "#49454f")
      assert.strictEqual(px(s["font-size"]), 16)
      assert.strictEqual(px(s["line-height"]), 24)
      // md.comp.search-bar.contained.no-actions.leading-space
      assert.strictEqual(px(s["padding-left"]), 16)
      const scrolled = yield* g.style(`${bar("search-scrolled")} .md-top-app-bar__search`, ["background-color"])
      assert.strictEqual(hex(scrolled["background-color"]), "#e6e0e9")
      const avatar = yield* g.box(`${bar("search")} .md-top-app-bar__avatar`)
      assert.strictEqual(avatar.width, 32)
      assert.strictEqual(avatar.height, 32)
      const monogram = yield* g.style(`${bar("search-center")} .md-top-app-bar__avatar`, [
        "background-color",
        "color",
        "font-size"
      ])
      assert.strictEqual(hex(monogram["background-color"]), "#6750a4")
      assert.strictEqual(hex(monogram.color), "#ffffff")
    })
  )

  it.effect("a live bar collapses as its content scrolls", () =>
    Effect.gen(function* () {
      const g = yield* Gallery
      yield* g.open("app-bars")
      yield* Effect.promise(() =>
        g.page.locator('[data-demo="live-large"]').evaluate((el) => el.scrollTo({ top: 300, behavior: "instant" }))
      )
      yield* Effect.promise(() => g.page.waitForTimeout(400))
      const surface = yield* g.box(bar("live-large"))
      assert.strictEqual(surface.height, 64)
      const frame = yield* g.box('[data-demo="live-large"]')
      // The bar stays at the top of its scroll container.
      assert.strictEqual(surface.y, frame.y)
      const s = yield* g.style(bar("live-large"), ["background-color"])
      assert.strictEqual(hex(s["background-color"]), "#f3edf7")
    })
  )

  it.effect("search bar trailing action inside, and a filled trailing action", () =>
    Effect.gen(function* () {
      const g = yield* Gallery
      yield* g.open("app-bars")
      const search = yield* g.box(`${bar("search-inner-action")} .md-top-app-bar__search`)
      const action = yield* g.box(`${bar("search-inner-action")} .md-top-app-bar__search-action`)
      // md.comp.search-bar.contained.trailing-actions.trailing-space: a 48dp slot 4dp from the end.
      assert.strictEqual(search.x + search.width - (action.x + action.width), 8)
      const surface = yield* g.box(bar("small-filled-action"))
      const filled = yield* g.box(`${bar("small-filled-action")} .md-toolbar-button--filled`)
      assert.strictEqual(filled.width, 40)
      assert.strictEqual(surface.x + surface.width - (filled.x + filled.width), 8)
      const f = yield* g.style(`${bar("small-filled-action")} .md-toolbar-button--filled`, [
        "background-color",
        "color"
      ])
      assert.strictEqual(hex(f["background-color"]), "#6750a4")
      assert.strictEqual(hex(f.color), "#ffffff")
      const wide = yield* g.box(`${bar("small-tonal-wide-action")} .md-toolbar-button--tonal`)
      assert.strictEqual(wide.width, 52)
      const t = yield* g.style(`${bar("small-tonal-wide-action")} .md-toolbar-button--tonal`, ["background-color"])
      assert.strictEqual(hex(t["background-color"]), "#e8def8")
    })
  )
})

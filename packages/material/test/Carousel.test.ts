// Carousel: keyline geometry, keys, activation, the press and ARIA.
// Values: https://m3.material.io/components/carousel/specs and Compose's carousel strategies;
// keys: https://m3.material.io/components/carousel/accessibility.
import { assert, describe, it } from "@effect/vitest"
import { Effect, Predicate, Schema } from "effect"
import { Component, UiSchema } from "effect/ui"
import { Html, HtmlCommand } from "effect/ui/html"
import { HtmlLocator, HtmlScene } from "effect/ui/html/testing"
import { Locator, Story } from "effect/ui/testing"
import {
  AnimateCarouselPress,
  Carousel,
  CarouselBase,
  CarouselCaption,
  CarouselEvents,
  carouselGeometry,
  CarouselMessage,
  carouselOrientation,
  LeaveCarousel
} from "../src/components/Carousel/Carousel.ts"
import { acknowledgeRipples } from "../src/Testing.ts"

const optionsOf = (args: unknown) => (Predicate.hasProperty(args, "options") ? args.options : undefined)

const visible = (g: ReturnType<typeof carouselGeometry>) =>
  g.items.filter((item) => item.visible).map((item) => Math.round(item.size))

describe("carouselGeometry", () => {
  it("multi-browse at 412dp: large, medium and a 40–56dp small item", () => {
    const g = carouselGeometry({ layout: "multiBrowse", width: 412, itemCount: 10, scroll: 0 })
    const [large, medium, small] = visible(g)
    assert.strictEqual(large, 188)
    assert.isTrue(small! >= 40 && small! <= 56)
    assert.isTrue(medium! > small! && medium! < large!)
    assert.strictEqual(large! + 8 + medium! + 8 + small!, 412 - 32)
    assert.strictEqual(g.items[0]!.contentSize, 188)
  })

  it("multi-browse ends with the last item large", () => {
    const g = carouselGeometry({ layout: "multiBrowse", width: 412, itemCount: 10, scroll: 1e6 })
    assert.deepStrictEqual(
      visible(g).toReversed(),
      visible(carouselGeometry({ layout: "multiBrowse", width: 412, itemCount: 10, scroll: 0 }))
    )
    assert.strictEqual(g.items[9]!.size, 188)
  })

  it("an item between keylines takes the interpolated size; its content keeps the large size", () => {
    const g = carouselGeometry({ layout: "multiBrowse", width: 412, itemCount: 10, scroll: 98 })
    const [first, second] = g.items
    assert.isTrue(first!.size < 188 && first!.size > 54)
    assert.isTrue(second!.size > 120 && second!.size < 188)
    assert.strictEqual(Math.round(first!.contentOffset * 2), Math.round(first!.size - 188))
  })

  it("snaps bring each item to the focal keyline, clamped to the scroll range", () => {
    const g = carouselGeometry({ layout: "multiBrowse", width: 412, itemCount: 10, scroll: 0 })
    assert.deepStrictEqual(g.snaps.slice(0, 3), [0, 196, 392])
    assert.strictEqual(g.snaps[9], g.maxScroll)
  })

  it("hero: one large item and a small one", () => {
    const g = carouselGeometry({ layout: "hero", width: 412, itemCount: 5, scroll: 0 })
    assert.deepStrictEqual(visible(g), [316, 56])
  })

  it("center-aligned hero: a large item between small ones", () => {
    const scroll = carouselGeometry({ layout: "centeredHero", width: 412, itemCount: 5, scroll: 0 }).snaps[1]!
    const g = carouselGeometry({ layout: "centeredHero", width: 412, itemCount: 5, scroll })
    assert.deepStrictEqual(visible(g), [56, 252, 56])
  })

  it("uncontained: items keep their width and the last runs past the edge", () => {
    const g = carouselGeometry({ layout: "uncontained", width: 412, itemCount: 5, itemWidth: 154, scroll: 0 })
    assert.deepStrictEqual(visible(g).slice(0, 2), [154, 154])
    const last = g.items[2]!
    assert.isTrue(16 + last.start + last.size > 412)
  })

  it("multi-aspect: items of their own widths, 8dp apart, leading padding only", () => {
    const g = carouselGeometry({
      layout: "multiAspect",
      width: 412,
      itemCount: 3,
      itemSizes: [362, 116, 204],
      scroll: 1e6
    })
    assert.deepStrictEqual(
      g.items.map((item) => item.size),
      [362, 116, 204]
    )
    assert.deepStrictEqual(
      g.items.map((item) => item.start - g.items[0]!.start),
      [0, 370, 494]
    )
    // At the end the last item meets the trailing edge: no trailing padding.
    assert.strictEqual(16 + g.items[2]!.start + 204, 412)
  })

  it("reduced motion: every item keeps the large size, unmasked", () => {
    const g = carouselGeometry({ layout: "multiBrowse", width: 412, itemCount: 5, reducedMotion: true, scroll: 0 })
    assert.deepStrictEqual(
      g.items.map((item) => item.size),
      [188, 188, 188, 188, 188]
    )
    assert.deepStrictEqual(
      g.items.map((item) => item.contentOffset),
      [0, 0, 0, 0, 0]
    )
    const hero = carouselGeometry({ layout: "hero", width: 412, itemCount: 3, reducedMotion: true, scroll: 0 })
    // The next hero item shows partly.
    assert.isTrue(16 + hero.items[1]!.start < 412)
  })

  it("full screen scrolls vertically, items 16dp apart", () => {
    assert.strictEqual(carouselOrientation("fullScreen"), "vertical")
    assert.strictEqual(carouselOrientation("multiBrowse"), "horizontal")
    const g = carouselGeometry({ layout: "fullScreen", width: 892, itemCount: 3, scroll: 454 })
    const [first, second] = g.items
    assert.strictEqual(g.padding, 0)
    assert.deepStrictEqual(g.snaps, [0, 908, 1816])
    const shown = (item: typeof first) => Math.min(892, item!.start + item!.size) - Math.max(0, item!.start)
    assert.strictEqual(Math.round(shown(first) + 16 + shown(second)), 892)
  })

  it("no items or no width draws nothing", () => {
    assert.deepStrictEqual(carouselGeometry({ layout: "hero", width: 0, itemCount: 3, scroll: 0 }).items, [])
    assert.deepStrictEqual(carouselGeometry({ layout: "hero", width: 412, itemCount: 0, scroll: 0 }).items, [])
  })
})

describe("CarouselBase", () => {
  it.effect("tracks its size and scroll, and moves focus with the keys", () =>
    Effect.gen(function* () {
      const s = yield* Story.make(CarouselBase, { layout: "multiBrowse", itemCount: 4 })
      s.send(CarouselMessage.MeasuredViewport({ width: 412, height: 220, rtl: false }))
      assert.strictEqual(s.model.width, 412)
      s.send(CarouselMessage.ScrolledViewport({ left: -120, top: 0 }))
      assert.strictEqual(s.model.scroll, 120)
      s.send(CarouselMessage.PressedItemKey({ index: 0, key: "ArrowRight" }))
      assert.strictEqual(s.model.active, 1)
      assert.deepStrictEqual(
        s.pending.map((p) => optionsOf(p.command.args)),
        [{ preventScroll: true }, { block: "nearest", inline: "nearest" }]
      )
      s.resolve(HtmlCommand.Focus, { found: true }).resolve(HtmlCommand.ScrollIntoView, { found: true })
      s.send(CarouselMessage.PressedItemKey({ index: 1, key: "End" }))
      assert.strictEqual(s.model.active, 3)
      s.resolve(HtmlCommand.Focus, { found: true }).resolve(HtmlCommand.ScrollIntoView, { found: true })
      s.send(CarouselMessage.PressedItemKey({ index: 3, key: "ArrowRight" }))
      assert.strictEqual(s.model.active, 3)
    })
  )

  // "Use the up and down arrow keys to leave the carousel and focus on the
  // next element on the page, like the Show all button."
  it.effect("Up and Down leave a horizontal carousel for the element before or after it", () =>
    Effect.gen(function* () {
      const s = yield* Story.make(CarouselBase, { layout: "multiBrowse", itemCount: 4 })
      s.send(CarouselMessage.MeasuredViewport({ width: 412, height: 220, rtl: false }))
      s.send(CarouselMessage.PressedItemKey({ index: 1, key: "ArrowDown" }))
      assert.strictEqual(s.model.active, 0)
      assert.deepStrictEqual(
        s.pending.map((p) => [
          p.command.name,
          Predicate.hasProperty(p.command.args, "direction") && p.command.args.direction
        ]),
        [["LeaveCarousel", "next"]]
      )
      s.resolve(LeaveCarousel, Component.noop)
      s.send(CarouselMessage.PressedItemKey({ index: 1, key: "ArrowUp" }))
      assert.deepStrictEqual(
        s.pending.map((p) => [
          p.command.name,
          Predicate.hasProperty(p.command.args, "direction") && p.command.args.direction
        ]),
        [["LeaveCarousel", "previous"]]
      )
      s.resolve(LeaveCarousel, Component.noop)
    })
  )

  it.effect("Enter, Space and a click activate an item", () =>
    Effect.gen(function* () {
      const s = yield* Story.make(CarouselBase, { layout: "hero", itemCount: 3 })
      s.send(CarouselMessage.PressedItemKey({ index: 2, key: "Enter" })).emitted(CarouselEvents.Activated({ index: 2 }))
      s.send(CarouselMessage.PressedItemKey({ index: 1, key: " " })).emitted(CarouselEvents.Activated({ index: 1 }))
      s.send(CarouselMessage.ClickedItem({ index: 0 })).emitted(CarouselEvents.Activated({ index: 0 }))
    })
  )

  // md.comp.carousel-item.disabled: a disabled item is skipped and never activated.
  it.effect("skips disabled items with the keys and never activates them", () =>
    Effect.gen(function* () {
      const s = yield* Story.make(CarouselBase, {
        layout: "multiBrowse",
        itemCount: 4,
        disabled: [false, true, false, true]
      })
      s.send(CarouselMessage.MeasuredViewport({ width: 412, height: 220, rtl: false }))
      s.send(CarouselMessage.PressedItemKey({ index: 0, key: "ArrowRight" }))
      assert.strictEqual(s.model.active, 2)
      s.resolve(HtmlCommand.Focus, { found: true }).resolve(HtmlCommand.ScrollIntoView, { found: true })
      s.send(CarouselMessage.PressedItemKey({ index: 2, key: "End" }))
      assert.strictEqual(s.model.active, 2)
      assert.deepStrictEqual(s.pending, [])
      // A Story throws at the next step on an event nobody acknowledged, so
      // these two emitting would fail the last send.
      s.send(CarouselMessage.ClickedItem({ index: 1 }))
      s.send(CarouselMessage.PressedItemKey({ index: 3, key: "Enter" }))
      s.send(CarouselMessage.ClickedItem({ index: 2 })).emitted(CarouselEvents.Activated({ index: 2 }))
    })
  )

  it.effect("follows the reduced-motion preference", () =>
    Effect.gen(function* () {
      const s = yield* Story.make(CarouselBase, { layout: "multiBrowse", itemCount: 3 })
      assert.deepStrictEqual(s.subscriptions, ['effect/ui/html/mediaQuery:"(prefers-reduced-motion: reduce)"'])
      s.send(CarouselMessage.ChangedReducedMotion({ reduce: true }))
      assert.isTrue(s.model.reducedMotion)
    })
  )

  it.effect("full screen measures and scrolls along its height, with Up and Down", () =>
    Effect.gen(function* () {
      const s = yield* Story.make(CarouselBase, { layout: "fullScreen", itemCount: 3 })
      s.send(CarouselMessage.MeasuredViewport({ width: 412, height: 892, rtl: false }))
      s.send(CarouselMessage.ScrolledViewport({ left: 0, top: 300 }))
      assert.strictEqual(s.model.scroll, 300)
      s.send(CarouselMessage.PressedItemKey({ index: 0, key: "ArrowRight" }))
      assert.strictEqual(s.model.active, 0)
      s.send(CarouselMessage.PressedItemKey({ index: 0, key: "ArrowDown" }))
      assert.strictEqual(s.model.active, 1)
      assert.deepStrictEqual(
        s.pending.map((p) => optionsOf(p.command.args)),
        [{ preventScroll: true }, { block: "nearest", inline: "nearest" }]
      )
      s.resolve(HtmlCommand.Focus, { found: true }).resolve(HtmlCommand.ScrollIntoView, { found: true })
      s.send(CarouselMessage.PressedItemKey({ index: 1, key: "ArrowUp" }))
      assert.strictEqual(s.model.active, 0)
      s.resolve(HtmlCommand.Focus, { found: true }).resolve(HtmlCommand.ScrollIntoView, { found: true })
    })
  )

  it.effect("mirrors the arrow keys right to left", () =>
    Effect.gen(function* () {
      const s = yield* Story.make(CarouselBase, { layout: "multiBrowse", itemCount: 4 })
      s.send(CarouselMessage.MeasuredViewport({ width: 412, height: 220, rtl: true }))
      s.send(CarouselMessage.PressedItemKey({ index: 0, key: "ArrowLeft" }))
      assert.strictEqual(s.model.active, 1)
      s.resolve(HtmlCommand.Focus, { found: true }).resolve(HtmlCommand.ScrollIntoView, { found: true })
    })
  )
})

const DemoMessage = UiSchema.TaggedEnum({ Opened: { name: Schema.String } })

const Demo = Html.component({ name: "Demo", model: Schema.Null, message: DemoMessage }).make({
  init: () => null,
  update: ($) => $.model,
  view: (h) =>
    h.div(
      Carousel(h, {
        label: "Places",
        items: ["Lake", "Canyon", "Glacier"].map((name) => ({
          key: name,
          label: name,
          onPress: DemoMessage.Opened({ name }),
          disabled: name === "Glacier",
          children: [CarouselCaption(h, { label: name })]
        }))
      })
    )
})

describe("Carousel", () => {
  it.effect("is a named carousel region of slides, each a tab stop", () =>
    Effect.gen(function* () {
      // A Scene doesn't run the headless carousel's mounts; the browser spec measures.
      const s = acknowledgeRipples(yield* HtmlScene.make(Demo, {}), 3).expectMount(
        Locator.className("md-carousel__track"),
        AnimateCarouselPress()
      )
      s.expect(HtmlLocator.role("region", { name: "Places" }))
        .toHaveAttribute("aria-roledescription", "carousel")
        .expect(HtmlLocator.role("group", { name: "Lake, 1 of 3" }))
        .toHaveAttribute("aria-roledescription", "slide")
        .expect(HtmlLocator.role("group", { name: "Lake, 1 of 3" }))
        .toHaveAttribute("tabindex", "0")
        .expect(HtmlLocator.role("group", { name: "Canyon, 2 of 3" }))
        .toHaveAttribute("tabindex", "0")
        // A disabled item says so and takes no focus, from Tab or a click.
        .expect(HtmlLocator.role("group", { name: "Glacier, 3 of 3" }))
        .toHaveAttribute("aria-disabled", "true")
        .expect(HtmlLocator.role("group", { name: "Glacier, 3 of 3" }))
        .toHaveAttribute("tabindex", false)
        .expect(Locator.className("md-carousel__item"))
        .toHaveCount(3)
        .expect(Locator.className("md-ripple"))
        .toHaveCount(3)
    })
  )
})

import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { Button } from "@nmnmcc/material/Button"
import { Carousel, CarouselCaption, type CarouselLayout } from "@nmnmcc/material/Carousel"
import { DemoPage, DemoSection } from "./DemoPage.ts"

// Placeholder photographs: a sky, hills and a sun in each place's hues.
const places = [
  { name: "Lakeside", sky: ["#9ec5e8", "#e7d3b0"], land: ["#3f6b4f", "#24412f"] },
  { name: "Canyon", sky: ["#f2b880", "#f7e1b5"], land: ["#b5562c", "#6e2f17"] },
  { name: "Glacier", sky: ["#bcd7f0", "#eef4fa"], land: ["#7fa3bf", "#3d5a73"] },
  { name: "Dunes", sky: ["#f6d28b", "#fbecc8"], land: ["#d79b4a", "#99642a"] },
  { name: "Forest", sky: ["#a9cfa1", "#e5f0d8"], land: ["#2f5b34", "#16301b"] },
  { name: "Harbour", sky: ["#8aa7d6", "#f2c6b4"], land: ["#33486e", "#1b263d"] },
  { name: "Meadow", sky: ["#b9dcf0", "#f3f0d0"], land: ["#7aa64a", "#456b24"] },
  { name: "Volcano", sky: ["#e08a6c", "#f6c9a3"], land: ["#4a3a3a", "#231a1a"] },
  { name: "Island", sky: ["#7fd0e0", "#e6f6f2"], land: ["#2c8a7a", "#155246"] },
  { name: "Tundra", sky: ["#c9c3e6", "#f1eef8"], land: ["#8b8fa8", "#4b4e63"] }
] as const

const photo = (place: (typeof places)[number], index: number) =>
  `data:image/svg+xml,${encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 300" preserveAspectRatio="xMidYMid slice"><defs><linearGradient id="s" x2="0" y2="1"><stop offset="0" stop-color="${
      place.sky[0]
    }"/><stop offset="1" stop-color="${place.sky[1]}"/></linearGradient></defs><rect width="400" height="300" fill="url(#s)"/><circle cx="${
      90 + ((index * 23) % 220)
    }" cy="90" r="34" fill="#fff8"/><path d="M0 210 Q100 ${150 + ((index * 7) % 40)} 200 200 T400 190 V300 H0Z" fill="${
      place.land[0]
    }"/><path d="M0 250 Q120 215 240 248 T400 240 V300 H0Z" fill="${place.land[1]}"/></svg>`
  )}`

const CarouselDemoMessage = UiSchema.TaggedEnum({ Opened: { name: Schema.String }, ClickedShowAll: {} })
type CarouselDemoMessage = typeof CarouselDemoMessage.Type

const aspectRatios = [16 / 9, 9 / 16, 1, 3 / 4, 4 / 3]

const items = (h: Html.H<CarouselDemoMessage>, count: number, aspect = false, disabled?: number) =>
  places.slice(0, count).map((place, index) => ({
    key: place.name,
    label: place.name,
    onPress: CarouselDemoMessage.Opened({ name: place.name }),
    disabled: index === disabled,
    aspectRatio: aspect ? aspectRatios[index % aspectRatios.length] : undefined,
    children: [h.img.attrs({ src: photo(place, index), alt: "" }), CarouselCaption(h, { label: place.name })]
  }))

const frame = (width: string) => ({ width, maxWidth: "100%", outline: "1px solid var(--md-sys-color-outline-variant)" })

const example = (
  h: Html.H<CarouselDemoMessage>,
  demo: string,
  layout: CarouselLayout,
  options: {
    readonly width?: string
    readonly itemWidth?: number
    readonly outlined?: boolean
    readonly disabled?: number
  } = {}
) =>
  h.div
    .attr("data-demo", demo)
    .style(frame(options.width ?? "412px"))
    .children(
      Carousel(h, {
        key: demo,
        label: `${layout} carousel`,
        layout,
        itemWidth: options.itemWidth,
        outlined: options.outlined,
        items: items(h, 10, layout === "multiAspect", options.disabled)
      })
    )

export const CarouselDemo = Html.component({
  name: "CarouselDemo",
  model: Schema.Struct({ opened: Schema.String }),
  message: CarouselDemoMessage
}).make({
  init: () => ({ opened: "" }),
  update: {
    Opened: ($, { name }) => $.evolve({ opened: () => name }),
    ClickedShowAll: ($) => $.evolve({ opened: () => "all" })
  },
  view: (h, model) =>
    DemoPage(h, { title: "Carousel" }).children(
      DemoSection(h, {
        title: "Multi-browse",
        id: "carousel-multi-browse",
        children: [
          // https://m3.material.io/components/carousel/accessibility: a Show all
          // button below the carousel, 4dp away; Down reaches it from an item.
          h.div
            .style({ display: "flex", flexDirection: "column", alignItems: "flex-start", gap: "4px" })
            .children(
              example(h, "multi-browse", "multiBrowse"),
              h.div
                .attr("data-demo", "show-all")
                .children(
                  Button(h, { label: "Show all", color: "text", onPress: CarouselDemoMessage.ClickedShowAll() })
                )
            ),
          example(h, "multi-browse-wide", "multiBrowse", { width: "800px" }),
          example(h, "multi-browse-outlined", "multiBrowse", { outlined: true })
        ]
      }),
      DemoSection(h, {
        title: "Uncontained",
        id: "carousel-uncontained",
        children: [
          example(h, "uncontained", "uncontained", { itemWidth: 154 }),
          example(h, "multi-aspect", "multiAspect")
        ]
      }),
      DemoSection(h, {
        title: "Hero",
        id: "carousel-hero",
        children: [example(h, "hero", "hero"), example(h, "hero-center", "centeredHero")]
      }),
      DemoSection(h, {
        title: "Full-screen",
        id: "carousel-full-screen",
        children: [
          // A compact window, 412 x 892dp, scrolling vertically.
          h.div
            .attr("data-demo", "full-screen")
            .style({ ...frame("412px"), height: "892px" })
            .children(
              Carousel(h, {
                key: "full-screen",
                label: "Full-screen carousel",
                layout: "fullScreen",
                items: items(h, 6)
              })
            )
        ]
      }),
      DemoSection(h, {
        title: "Disabled item",
        id: "carousel-disabled",
        children: [
          // The second item is disabled: 38%, skipped by Tab and the arrows.
          example(h, "disabled", "multiBrowse", { disabled: 1 }),
          example(h, "disabled-outlined", "multiBrowse", { outlined: true, disabled: 1 })
        ]
      }),
      DemoSection(h, {
        title: "Few items",
        id: "carousel-few",
        children: [
          h.div
            .attr("data-demo", "multi-browse-two")
            .style(frame("412px"))
            .children(Carousel(h, { key: "two", label: "Two items", items: items(h, 2) }))
        ]
      }),
      h.p.attr("role", "status").children(model.opened === "" ? "No item opened" : `Opened ${model.opened}`)
    )
})

import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { Carousel, CarouselCaption } from "@nmnmcc/material/Carousel"

const albums = ["Glass Souls", "Low Tide", "Northbound", "Paper Moons", "Static", "Orchard", "Long Way Home"]

const cover = (hue: number) =>
  `data:image/svg+xml,${encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 300"><rect width="300" height="300" fill="hsl(${hue} 50% 60%)"/><circle cx="150" cy="150" r="90" fill="hsl(${hue} 60% 85%)"/></svg>`
  )}`

export const Example = Html.component({
  name: "CarouselUncontained",
  model: Schema.Null,
  message: UiSchema.TaggedEnum({})
}).make({
  init: () => null,
  update: {},
  view: (h) =>
    h.div.style({ display: "block", width: "100%" }).children(
      Carousel(h, {
        label: "New albums",
        layout: "uncontained",
        itemWidth: 160,
        items: albums.map((album, index) => ({
          key: album,
          label: album,
          children: [h.img.attrs({ src: cover(index * 50), alt: "" }), CarouselCaption(h, { label: album })]
        }))
      })
    )
})

import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { Carousel, CarouselCaption } from "@nmnmcc/material/Carousel"

const stories = [
  { title: "The night market", by: "Food" },
  { title: "Above the clouds", by: "Travel" },
  { title: "Twelve songs, one night", by: "Music" },
  { title: "Building a boat", by: "Craft" }
]

const photo = (hue: number) =>
  `data:image/svg+xml,${encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 300"><rect width="400" height="300" fill="hsl(${hue} 55% 75%)"/><circle cx="300" cy="90" r="40" fill="hsl(${hue} 70% 92%)"/><path d="M0 220 Q200 150 400 230 V300 H0Z" fill="hsl(${hue} 45% 30%)"/></svg>`
  )}`

export const Example = Html.component({
  name: "CarouselHero",
  model: Schema.Null,
  message: UiSchema.TaggedEnum({})
}).make({
  init: () => null,
  update: {},
  view: (h) =>
    h.div.style({ display: "block", width: "100%" }).children(
      Carousel(h, {
        label: "Featured stories",
        layout: "hero",
        itemWidth: 400,
        items: stories.map((story, index) => ({
          key: story.title,
          label: story.title,
          children: [
            h.img.attrs({ src: photo(200 + index * 40), alt: "" }),
            CarouselCaption(h, { label: story.title, supportingText: story.by })
          ]
        }))
      })
    )
})

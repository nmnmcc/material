import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { Carousel, CarouselCaption } from "@nmnmcc/material/Carousel"

const Message = UiSchema.TaggedEnum({ ClickedPlace: { name: Schema.String } })

const places = ["Lakeside", "Canyon", "Glacier", "Dunes", "Forest", "Harbour", "Meadow", "Island"]

// A placeholder photograph: a sky and a hill in one hue.
const photo = (hue: number) =>
  `data:image/svg+xml,${encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 300"><rect width="400" height="300" fill="hsl(${hue} 60% 80%)"/><path d="M0 200 Q200 120 400 210 V300 H0Z" fill="hsl(${hue} 40% 35%)"/></svg>`
  )}`

export const Example = Html.component({
  name: "CarouselExample",
  model: Schema.Struct({ opened: Schema.String }),
  message: Message
}).make({
  init: () => ({ opened: "Pick a place" }),
  update: { ClickedPlace: ($, { name }) => $.evolve({ opened: () => `Opened ${name}` }) },
  view: (h, model) =>
    h.div.style({ display: "block", width: "100%" }).children(
      Carousel(h, {
        label: "Places",
        items: places.map((name, index) => ({
          key: name,
          label: name,
          onPress: Message.ClickedPlace({ name }),
          children: [h.img.attrs({ src: photo(index * 45), alt: "" }), CarouselCaption(h, { label: name })]
        }))
      }),
      h.p(model.opened)
    )
})

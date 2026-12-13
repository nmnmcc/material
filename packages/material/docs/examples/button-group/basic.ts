import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { ButtonGroup } from "@nmnmcc/material/ButtonGroup"
import { IconButton } from "@nmnmcc/material/IconButton"

const Message = UiSchema.TaggedEnum({ ClickedPrevious: {}, ClickedPlay: {}, ClickedNext: {} })

export const Example = Html.component({
  name: "ButtonGroupExample",
  model: Schema.Struct({ track: Schema.Finite, playing: Schema.Boolean }),
  message: Message
}).make({
  init: () => ({ track: 1, playing: false }),
  update: {
    ClickedPrevious: ($) => $.evolve({ track: (track) => Math.max(1, track - 1) }),
    ClickedPlay: ($) => $.evolve({ playing: (playing) => !playing }),
    ClickedNext: ($) => $.evolve({ track: (track) => track + 1 })
  },
  view: (h, model) => {
    const skip = (icon: string, ariaLabel: string, onPress: typeof Message.Type) =>
      IconButton(h, { icon, ariaLabel, color: "tonal", size: "medium", onPress })
    return h.div(
      ButtonGroup(h, {
        ariaLabel: "Playback",
        size: "medium",
        items: [
          { value: "previous", button: skip("skip_previous", "Previous", Message.ClickedPrevious()) },
          {
            value: "play",
            button: IconButton(h, {
              icon: model.playing ? "pause" : "play_arrow",
              ariaLabel: model.playing ? "Pause" : "Play",
              color: "filled",
              size: "medium",
              width: "wide",
              filled: true,
              onPress: Message.ClickedPlay()
            })
          },
          { value: "next", button: skip("skip_next", "Next", Message.ClickedNext()) }
        ]
      }),
      h.span(`Track ${model.track}, ${model.playing ? "playing" : "paused"}`)
    )
  }
})

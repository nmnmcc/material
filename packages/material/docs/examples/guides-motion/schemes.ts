import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { Button } from "@nmnmcc/material/Button"
import { defaultConfig, MotionScheme, Theme } from "@nmnmcc/material/Theme"
import { className } from "@nmnmcc/material/Typography"

const Message = UiSchema.TaggedEnum({ ClickedMove: {} })

const track = { position: "relative", width: "240px", height: "48px", borderRadius: "24px" }

// Moving is spatial: the default spatial spring, as its scheme defines it.
const dot = (moved: boolean) => ({
  position: "absolute",
  top: "4px",
  left: "4px",
  width: "40px",
  height: "40px",
  borderRadius: "50%",
  backgroundColor: "var(--md-sys-color-primary)",
  transform: moved ? "translateX(192px)" : "none",
  transition:
    "transform var(--md-sys-motion-spring-default-spatial-duration) var(--md-sys-motion-spring-default-spatial)"
})

export const Example = Html.component({
  name: "MotionSchemes",
  model: Schema.Struct({ moved: Schema.Boolean }),
  message: Message
}).make({
  init: () => ({ moved: false }),
  update: { ClickedMove: ($) => $.evolve({ moved: (moved) => !moved }) },
  view: (h, model) =>
    h.div(
      MotionScheme.literals.map((motion) => {
        const theme = { ...defaultConfig, motion }
        return Theme(h, theme, { display: "grid", gap: "8px", padding: "8px" })
          .key(motion)
          .children(
            h.span.class(className("labelLarge")).children(motion),
            h.div
              .style({ ...track, backgroundColor: "var(--md-sys-color-surface-container-highest)" })
              .children(h.div.style(dot(model.moved)))
          )
      }),
      Button(h, { label: model.moved ? "Move back" : "Move", onPress: Message.ClickedMove() })
    )
})

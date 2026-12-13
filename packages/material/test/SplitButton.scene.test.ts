// Split button names, menu requests and picks.
import { describe, it, layer } from "@effect/vitest"
import { Effect, Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { HtmlLocator, HtmlPlay, HtmlScene } from "effect/ui/html/testing"
import { MenuEvents } from "effect/ui/kit"
import { Locator, TestHost } from "effect/ui/testing"
import { Menu } from "../src/components/Menu/Menu.ts"
import { SplitButton } from "../src/components/SplitButton/SplitButton.ts"
import { acknowledgeRipples } from "../src/Testing.ts"

const DemoMessage = UiSchema.TaggedEnum({
  ClickedSend: {},
  RequestedMenu: { open: Schema.Boolean },
  PickedOption: { value: Schema.String }
})

const Demo = Html.component({
  name: "Demo",
  props: Schema.Struct({ disabled: Schema.Boolean }),
  model: Schema.Struct({ open: Schema.Boolean, log: Schema.String }),
  message: DemoMessage
}).make({
  init: () => ({ open: false, log: "" }),
  update: {
    ClickedSend: ($) => $.evolve({ log: () => "sent" }),
    RequestedMenu: ($, { open }) => $.evolve({ open: () => open }),
    PickedOption: ($, { value }) => $.evolve({ log: () => `picked ${value}` })
  },
  view: (h, model) =>
    h.div(
      SplitButton(h, {
        key: "send",
        label: "Send",
        icon: "send",
        disabled: h.props.disabled,
        onPress: DemoMessage.ClickedSend(),
        menuLabel: "More send options",
        open: model.open,
        onOpenChange: (open) => DemoMessage.RequestedMenu({ open }),
        items: [
          { value: "schedule", label: "Schedule send", icon: "schedule_send" },
          { value: "draft", label: "Save as draft" }
        ],
        onPick: (value) => DemoMessage.PickedOption({ value })
      }),
      h.output.children(model.log)
    )
})

const send = HtmlLocator.role("button", { name: "Send" })
const more = HtmlLocator.role("button", { name: "More send options" })

describe("SplitButton", () => {
  it.effect("the leading button sends its press", () =>
    Effect.gen(function* () {
      const s = acknowledgeRipples(yield* HtmlScene.make(Demo, { disabled: false }), 4)
      s.expect(send).toHaveAttribute("type", "button").click(send).expect(Locator.text("sent")).toHaveText("sent")
    })
  )

  it.effect("the trailing button is a named, collapsed menu button", () =>
    Effect.gen(function* () {
      const s = acknowledgeRipples(yield* HtmlScene.make(Demo, { disabled: false }), 4)
      s.expect(more).toHaveAttributes({
        "aria-haspopup": "menu",
        "aria-expanded": "false",
        type: "button"
      })
    })
  )

  it.effect("opens and closes as the menu asks, and reports a pick", () =>
    Effect.gen(function* () {
      const s = acknowledgeRipples(yield* HtmlScene.make(Demo, { disabled: false }), 4)
      s.childEmit(Menu, "send", MenuEvents.RequestedOpen({ reason: "trigger-press", triggerId: null }))
        .expect(more)
        .toHaveAttribute("aria-expanded", "true")
        .expect(HtmlLocator.role("menuitem", { name: "Schedule send" }))
        .toExist()
        .childEmit(Menu, "send", MenuEvents.Picked({ value: "draft" }))
        .expect(Locator.text("picked draft"))
        .toHaveText("picked draft")
        .childEmit(Menu, "send", MenuEvents.RequestedClose({ reason: "escape-key" }))
        .expect(more)
        .toHaveAttribute("aria-expanded", "false")
    })
  )

  it.effect("disables both buttons", () =>
    Effect.gen(function* () {
      const s = acknowledgeRipples(yield* HtmlScene.make(Demo, { disabled: true }), 4)
      s.expect(send).toBeDisabled().expect(more).toBeDisabled()
    })
  )
})

layer(TestHost.layer(), { buildPerTest: true })("SplitButton with the real menu", (hosted) => {
  hosted.effect("ArrowDown opens the menu on its first item, Enter picks it and closes", () =>
    Effect.gen(function* () {
      const play = yield* HtmlPlay.make(Demo, { disabled: false })
      yield* play.keydown(more, "ArrowDown")
      yield* play.expect(more).toHaveAttribute("aria-expanded", "true")
      yield* play.keydown(HtmlLocator.role("menuitem", { name: "Schedule send" }), "Enter")
      yield* play.expect(Locator.text("picked schedule")).toHaveText("picked schedule")
      yield* play.expect(more).toHaveAttribute("aria-expanded", "false")
    })
  )

  hosted.effect("a press opens the menu and Escape closes it", () =>
    Effect.gen(function* () {
      const play = yield* HtmlPlay.make(Demo, { disabled: false })
      yield* play.click(more)
      yield* play.expect(more).toHaveAttribute("aria-expanded", "true")
      yield* play.keydown(HtmlLocator.role("menu"), "Escape")
      yield* play.expect(more).toHaveAttribute("aria-expanded", "false")
    })
  )
})

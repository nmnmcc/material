// Badge: its text, size and what assistive technology reads.
import { assert, describe, it } from "@effect/vitest"
import { Effect, Schema } from "effect"
import { Html } from "effect/ui/html"
import { HtmlScene } from "effect/ui/html/testing"
import { Locator } from "effect/ui/testing"
import { Badge, BadgeAnchor, badgeText } from "../src/components/Badge/Badge.ts"
import { Icon } from "../src/Icon.ts"

const Demo = Html.component({
  name: "Demo",
  props: Schema.Struct({ count: Schema.Finite }),
  model: Schema.Null,
  message: Schema.Never
}).make({
  init: () => null,
  update: ($) => $.model,
  view: (h) =>
    h.div(
      h.span.attr("data-testid", "dot").children(Badge(h)),
      h.span.attr("data-testid", "labelled-dot").children(Badge(h, { label: "New mail" })),
      h.span.attr("data-testid", "count").children(Badge(h, { value: h.props.count })),
      BadgeAnchor(h, {
        badge: Badge(h, { value: h.props.count, label: `${h.props.count} unread` }),
        children: [Icon(h, "mail")]
      }).attr("data-testid", "anchor")
    )
})

describe("Badge", () => {
  it("caps numbers at max", () => {
    assert.strictEqual(badgeText(3), "3")
    assert.strictEqual(badgeText(999), "999")
    assert.strictEqual(badgeText(1000), "999+")
    assert.strictEqual(badgeText(120, 99), "99+")
    assert.strictEqual(badgeText(-2), "0")
    assert.strictEqual(badgeText("New"), "New")
  })

  it.effect("a small badge without a label is hidden from assistive technology", () =>
    Effect.gen(function* () {
      const s = yield* HtmlScene.make(Demo, { count: 3 })
      s.expect(Locator.inside(Locator.testId("dot"), Locator.className("md-badge--small")))
        .toHaveAttribute("aria-hidden", "true")
        .expect(Locator.testId("labelled-dot"))
        .toHaveText("New mail")
    })
  )

  it.effect("a large badge shows the count; with a label, the label is what is read", () =>
    Effect.gen(function* () {
      const s = yield* HtmlScene.make(Demo, { count: 1200 })
      s.expect(Locator.testId("count"))
        .toHaveText("999+")
        .expect(Locator.inside(Locator.testId("anchor"), Locator.className("md-visually-hidden")))
        .toHaveText("1200 unread")
        .expect(
          Locator.inside(
            Locator.inside(Locator.testId("anchor"), Locator.className("md-badge--large")),
            Locator.attr("aria-hidden", "true")
          )
        )
        .toHaveText("999+")
    })
  )
})

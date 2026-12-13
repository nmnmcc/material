import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { Badge, BadgeAnchor } from "@nmnmcc/material/Badge"
import { Icon } from "@nmnmcc/material/Icon"

export const Example = Html.component({
  name: "BadgeSizes",
  model: Schema.Null,
  message: UiSchema.TaggedEnum({})
}).make({
  init: () => null,
  update: {},
  view: (h) =>
    // Large badges reach past their icon: leave room between anchors.
    h.div
      .style({ gap: "32px" })
      .children(
        BadgeAnchor(h, { badge: Badge(h, { label: "New activity" }), children: [Icon(h, "notifications")] }),
        BadgeAnchor(h, { badge: Badge(h, { value: 8 }), children: [Icon(h, "chat")] }),
        BadgeAnchor(h, { badge: Badge(h, { value: 1200, label: "Over 999 updates" }), children: [Icon(h, "update")] }),
        BadgeAnchor(h, { badge: Badge(h, { value: 120, max: 99 }), children: [Icon(h, "forum")] }),
        BadgeAnchor(h, { badge: Badge(h, { value: "New" }), children: [Icon(h, "inbox")] })
      )
})

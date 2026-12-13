import { Schema } from "effect"
import { Html } from "effect/ui/html"
import { Badge, BadgeAnchor } from "@nmnmcc/material/Badge"
import { Icon } from "@nmnmcc/material/Icon"
import { className } from "@nmnmcc/material/Typography"
import { DemoPage, DemoSection } from "./DemoPage.ts"

/** A navigation item like the rail's: a 56 × 32 indicator around the icon, then a label. */
const navItem = <M>(h: Html.H<M>, icon: string, label: string, badge: ReturnType<typeof Badge<M>>) =>
  h.span
    .style({ display: "inline-flex", flexDirection: "column", alignItems: "center", gap: "4px", width: "80px" })
    .children(
      h.span
        .style({
          display: "inline-flex",
          alignItems: "center",
          justifyContent: "center",
          width: "56px",
          height: "32px",
          borderRadius: "16px",
          backgroundColor: "var(--md-sys-color-secondary-container)",
          color: "var(--md-sys-color-on-secondary-container)"
        })
        .children(BadgeAnchor(h, { badge, children: [Icon(h, icon, { filled: true })] })),
      h.span.class(className("labelMedium")).style({ color: "var(--md-sys-color-on-surface)" }).children(label)
    )

export const BadgesDemo = Html.component({
  name: "BadgesDemo",
  model: Schema.Null,
  message: Schema.Never
}).make({
  init: () => null,
  update: ($) => $.model,
  view: (h) =>
    DemoPage(h, { title: "Badges" }).children(
      DemoSection(h, {
        title: "Small and large",
        children: [
          Badge(h).attr("data-demo", "small"),
          Badge(h, { value: 3 }).attr("data-demo", "large-1"),
          Badge(h, { value: 42 }).attr("data-demo", "large-2"),
          Badge(h, { value: 999 }).attr("data-demo", "large-3"),
          Badge(h, { value: 1000 }).attr("data-demo", "large-max"),
          Badge(h, { value: 120, max: 99 }).attr("data-demo", "large-max-99"),
          Badge(h, { value: "New" }).attr("data-demo", "large-text")
        ]
      }),
      DemoSection(h, {
        title: "On icons",
        children: [
          BadgeAnchor(h, {
            badge: Badge(h, { label: "New notifications" }),
            children: [Icon(h, "notifications")]
          }).attr("data-demo", "anchor-small"),
          BadgeAnchor(h, {
            badge: Badge(h, { value: 3, label: "3 unread messages" }),
            children: [Icon(h, "mail")]
          }).attr("data-demo", "anchor-large"),
          BadgeAnchor(h, {
            badge: Badge(h, { value: 1000, label: "More than 999 updates" }),
            children: [Icon(h, "update")]
          }).attr("data-demo", "anchor-max")
        ]
      }),
      DemoSection(h, {
        title: "On navigation items",
        children: [
          navItem(h, "inbox", "Inbox", Badge(h, { label: "New mail" })).attr("data-demo", "nav-small"),
          navItem(h, "chat", "Chat", Badge(h, { value: 3, label: "3 new chats" })).attr("data-demo", "nav-large"),
          navItem(h, "groups", "Spaces", Badge(h, { value: 1000, label: "More than 999 new posts" })).attr(
            "data-demo",
            "nav-max"
          )
        ]
      })
    )
})

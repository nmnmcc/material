import { Schema } from "effect"
import { Html } from "effect/ui/html"
import { Divider, DividerSubhead, type DividerInset } from "@nmnmcc/material/Divider"
import { className } from "@nmnmcc/material/Typography"
import { DemoPage, DemoSection } from "./DemoPage.ts"

const insets: ReadonlyArray<DividerInset> = ["none", "inset", "middle"]
const names: { readonly [I in DividerInset]: string } = { none: "Full width", inset: "Inset", middle: "Middle inset" }

const frame = {
  display: "flex",
  boxSizing: "border-box",
  backgroundColor: "var(--md-sys-color-surface)",
  color: "var(--md-sys-color-on-surface)"
} as const

export const DividersDemo = Html.component({
  name: "DividersDemo",
  model: Schema.Null,
  message: Schema.Never
}).make({
  init: () => null,
  update: ($) => $.model,
  view: (h) =>
    DemoPage(h, { title: "Dividers" }).children(
      DemoSection(h, {
        title: "Horizontal",
        children: insets.map((inset) =>
          h.figure.style({ margin: "0", display: "flex", flexDirection: "column", gap: "8px" }).children(
            h.div
              .attr("data-demo", `horizontal-${inset}`)
              .style({ ...frame, flexDirection: "column", width: "320px", paddingBlock: "24px" })
              .children(Divider(h, { inset })),
            h.figcaption.class(className("labelMedium")).children(names[inset])
          )
        )
      }),
      DemoSection(h, {
        title: "Vertical",
        children: insets.map((inset) =>
          h.figure.style({ margin: "0", display: "flex", flexDirection: "column", gap: "8px" }).children(
            h.div
              .attr("data-demo", `vertical-${inset}`)
              .style({ ...frame, flexDirection: "row", height: "120px", paddingInline: "24px" })
              .children(Divider(h, { orientation: "vertical", inset })),
            h.figcaption.class(className("labelMedium")).children(names[inset])
          )
        )
      }),
      DemoSection(h, {
        title: "With subhead",
        children: [
          h.div
            .attr("data-demo", "subhead")
            .style({ ...frame, flexDirection: "column", width: "320px", paddingBlock: "16px" })
            .children(DividerSubhead(h, { label: "Subheader", level: 3 }))
        ]
      }),
      DemoSection(h, {
        title: "In content",
        children: [
          h.div
            .attr("data-demo", "content")
            .style({ ...frame, flexDirection: "column", width: "320px", gap: "16px", paddingBlock: "16px" })
            .children(
              h.p
                .class(className("bodyMedium"))
                .style({ margin: "0 16px" })
                .children("Dividers group content into clear sections."),
              Divider(h, { inset: "middle" }),
              h.div
                .style({ display: "flex", alignItems: "center", gap: "16px", paddingInline: "16px", height: "40px" })
                .children(
                  h.span.class(className("labelLarge")).children("Bold"),
                  Divider(h, { orientation: "vertical", decorative: true }),
                  h.span.class(className("labelLarge")).children("Italic"),
                  Divider(h, { orientation: "vertical", decorative: true }),
                  h.span.class(className("labelLarge")).children("Underline")
                )
            )
        ]
      })
    )
})

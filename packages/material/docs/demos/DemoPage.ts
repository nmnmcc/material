import type { View } from "effect/ui"
import type { Html } from "effect/ui/html"
import { className } from "@nmnmcc/material/Typography"

/** The frame of a demo page: its title, then sections. */
export const DemoPage = <M>(h: Html.H<M>, options: { readonly title: string }) =>
  h.article.class("demo-page").children(h.h1.class(className("headlineMedium")).children(options.title))

/** A titled section of a demo page with a row of examples. */
export const DemoSection = <M, C extends View.Children<M>>(
  h: Html.H<M>,
  options: { readonly title: string; readonly id?: string; readonly children: C }
) =>
  h.section
    .class("demo-section")
    .attr("id", options.id)
    .children(
      h.h2.class(className("titleLarge")).children(options.title),
      h.div.class("demo-row").children(options.children)
    )

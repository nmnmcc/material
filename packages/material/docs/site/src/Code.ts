/**
 * Highlighted code, as `site.css` colors it.
 */
import type { Html } from "effect/ui/html"
import type { Line } from "./Highlight.ts"

export const Code = <M>(h: Html.H<M>, lines: ReadonlyArray<Line>, language: string) =>
  h.pre
    .class("doc-code")
    .attr("data-language", language)
    .children(
      h.code(
        lines.map((line, index) =>
          h.span
            .key(String(index))
            .class("doc-code__line")
            .children(
              line.map(([text, token], run) =>
                token === undefined ? text : h.span.key(String(run)).attr("data-token", token).children(text)
              )
            )
        )
      )
    )

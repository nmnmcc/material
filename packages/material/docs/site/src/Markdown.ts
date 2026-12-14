/**
 * Renders the documentation's Markdown with the library's type scale and
 * surfaces: headings with anchors, highlighted code, tables, callouts, and the
 * `Example` island, which draws a live example above its source.
 */
import { Option } from "effect"
import { Html, Markdown } from "effect/ui/html"
import { Card } from "@nmnmcc/material/Card"
import { Divider } from "@nmnmcc/material/Divider"
import { className, type TypeRole } from "@nmnmcc/material/Typography"
import { InlineIslands, Islands } from "../vocabulary.ts"
import { Code } from "./Code.ts"
import { Example } from "./Example.ts"
import { highlight } from "./Highlight.ts"

/** The text of inline content, without marks. */
export const plainText = (content: ReadonlyArray<Markdown.Inline>): string =>
  content
    .map((node) => {
      switch (node._tag) {
        case "Text":
        case "InlineCode":
          return node.value
        case "HardBreak":
          return " "
        case "Image":
          return node.alt
        default:
          return plainText(node.content)
      }
    })
    .join("")

/** A link as the site serves it: under its base (GitHub Pages' "/material/"), without `.md`. */
export const siteUrl = (url: string) => {
  if (/^[a-z]+:|^#/.test(url)) return url
  // Links between Markdown files name the file, so they also work on GitHub
  // and in node_modules; the site serves the page without the extension.
  const page = url.replace(/\.md(?=#|$)/, "")
  return page.startsWith("/") && !page.startsWith("//") ? `${import.meta.env.BASE_URL.replace(/\/$/, "")}${page}` : page
}

/** GitHub's heading anchors, which docgen's contents links use. */
export const anchor = (text: string) =>
  text
    .toLowerCase()
    .trim()
    .replaceAll(/[^\p{L}\p{N}\s-]/gu, "")
    .replaceAll(/\s/g, "-")

const roles: Record<Markdown.HeadingLevel, TypeRole> = {
  1: "displaySmall",
  2: "headlineMedium",
  3: "titleLarge",
  4: "titleMedium",
  5: "titleSmall",
  6: "labelLarge"
}

/** The second-level headings of a document, for "On this page". */
export const outline = (document: Markdown.Document) =>
  document.blocks.flatMap((block) => (block._tag === "Heading" && block.level === 2 ? [plainText(block.content)] : []))

/** A document's headings, by anchor, to scroll one into view: the first of each anchor. */
export const HeadingRef = Html.ref("Doc.heading", "h2")

/** A document, rendered. */
export const Doc = <M>(html: Html.H<M>, document: Markdown.Document) => {
  const seen = new Set<string>()
  return Markdown.view(html, document, {
    views: {
      Heading: (h, heading, content) => {
        const id = anchor(plainText(heading.content))
        const first = !seen.has(id)
        seen.add(id)
        const element = h[`h${heading.level}`].class("doc-heading", className(roles[heading.level])).attr("id", id)
        return (first ? element.ref(HeadingRef.at(id)) : element).children(
          h.a
            .class("doc-heading__anchor")
            .attrs({ href: `#${id}`, "aria-hidden": "true", tabindex: "-1" })
            .children("#"),
          ...content
        )
      },
      Paragraph: (h, _, content) => h.p.class("doc-paragraph", className("bodyLarge")).children(...content),
      List: (h, list, items) =>
        (list.isOrdered ? h.ol : h.ul).class("doc-list", className("bodyLarge")).children(...items),
      InlineCode: (h, code) => h.code.class("doc-code-inline").children(code.value),
      Link: (h, link, content) => {
        const external = /^https?:/.test(link.url)
        const url = siteUrl(link.url)
        return h.a
          .class("doc-link")
          .attrs({ href: url, target: external ? "_blank" : undefined, rel: external ? "noreferrer" : undefined })
          .children(...content)
      },
      CodeBlock: (h, block) => {
        const language = Option.getOrElse(block.language, () => "text")
        return h.div.class("doc-block").children(Code(h, highlight(block.value, language), language))
      },
      Blockquote: (h, _, blocks) =>
        Card(h, { variant: "filled" })
          .class("doc-callout")
          .attr("data-tone", "note")
          .children(...blocks),
      ThematicBreak: (h) => Divider(h, {}),
      Table: (h, _, header, rows) =>
        h.div
          .class("doc-table")
          .children(h.table.class(className("bodyMedium")).children(h.thead(header), h.tbody(...rows))),
      TableCell: (h, _, content, alignment, isHeader) =>
        (isHeader ? h.th.attr("scope", "col") : h.td)
          .attr("data-align", alignment === "None" ? undefined : alignment.toLowerCase())
          .children(...content)
    },
    islands: Markdown.islandsFor(Islands, {
      Example: (h, { id }, _content, occurrence) => Example(h, { key: `example-${occurrence}`, props: { id } }),
      Callout: (h, { tone }, content) =>
        Card(h, { variant: "filled" })
          .class("doc-callout")
          .attr("data-tone", tone)
          .children(...content)
    }),
    inlineIslands: Markdown.islandsFor(InlineIslands, {
      Kbd: (h, _, content) => h.kbd.class("doc-kbd").children(...content)
    })
  }).class("doc")
}

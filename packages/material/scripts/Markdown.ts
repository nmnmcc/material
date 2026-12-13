/**
 * The site's HTML as Markdown, with its links made absolute.
 */
import { NodeHtmlMarkdown } from "node-html-markdown"
import { HTMLElement, parse } from "node-html-parser"

// Markdown tables have no spans: a cell spanning rows is repeated on each, and
// one spanning columns is followed by empty cells.
const unspan = (table: HTMLElement): void => {
  const carried = new Map<string, string>()
  for (const [row, element] of table.querySelectorAll("tr").entries()) {
    const own = element.childNodes.filter(
      (node): node is HTMLElement => node instanceof HTMLElement && (node.tagName === "TD" || node.tagName === "TH")
    )
    const cells: Array<string> = []
    for (let column = 0; own.length > 0 || carried.has(`${row},${column}`); column++) {
      const above = carried.get(`${row},${column}`)
      if (above !== undefined) {
        cells.push(above)
        continue
      }
      const cell = own.shift()
      if (cell === undefined) break
      const width = Number(cell.getAttribute("colspan") ?? 1)
      const height = Number(cell.getAttribute("rowspan") ?? 1)
      const copy = `<td>${cell.innerHTML}</td>`
      cells.push(copy, ...Array.from({ length: width - 1 }, () => "<td></td>"))
      for (let below = 1; below < height; below++) carried.set(`${row + below},${column}`, copy)
      column += width - 1
    }
    element.innerHTML = cells.join("")
  }
}

const flattenSpans = (html: string): string => {
  if (!html.includes("<table")) return html
  const root = parse(html)
  for (const table of root.querySelectorAll("table")) unspan(table)
  return root.toString()
}

/**
 * A converter whose links go through `absolute`.
 *
 * - `absolute`: a link as written on the site (`/m3/pages/...`) → its address.
 */
export const converter = (absolute: (href: string) => string) => {
  const markdown = new NodeHtmlMarkdown({ bulletMarker: "-", useInlineLinks: true })
  return (html: string): string =>
    markdown
      .translate(flattenSpans(html).replaceAll(/href="([^"]*)"/g, (_, href: string) => `href="${absolute(href)}"`))
      .trim()
}

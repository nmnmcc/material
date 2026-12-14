import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { TreeView, type TreeItem } from "@nmnmcc/material/extended/TreeView"

const file = (id: string, size: string): TreeItem => ({
  id,
  label: id.slice(id.lastIndexOf("/") + 1),
  icon: "description",
  trailingText: size
})

const files: ReadonlyArray<TreeItem> = [
  {
    id: "src",
    label: "src",
    icon: "folder",
    children: [
      {
        id: "src/components",
        label: "components",
        icon: "folder",
        children: [file("src/components/Button.ts", "4 KB"), file("src/components/Chip.ts", "6 KB")]
      },
      file("src/index.ts", "1 KB")
    ]
  },
  { id: "docs", label: "docs", icon: "folder", children: [file("docs/README.md", "2 KB")] },
  file("package.json", "1 KB")
]

const Message = UiSchema.TaggedEnum({ OpenedFile: { id: Schema.String } })

export const Example = Html.component({
  name: "TreeViewFilesExample",
  model: Schema.Struct({ opened: Schema.String }),
  message: Message
}).make({
  init: () => ({ opened: "" }),
  update: { OpenedFile: ($, { id }) => $.evolve({ opened: () => id }) },
  view: (h, model) =>
    h.div.style({ width: "100%", maxWidth: "360px" }).children(
      TreeView(h, {
        label: "Files",
        items: files,
        initialExpanded: ["src"],
        onActivate: (id) => Message.OpenedFile({ id })
      }),
      h.p.children(model.opened === "" ? "Open a file" : `Opened ${model.opened}`)
    )
})

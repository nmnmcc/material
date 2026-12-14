import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { TreeView, type TreeItem } from "@nmnmcc/material/extended/TreeView"
import { DemoPage, DemoSection } from "./DemoPage.ts"

const file = (id: string, label: string, size?: string): TreeItem => ({
  id,
  label,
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
        children: [
          file("src/components/Button.ts", "Button.ts", "12 KB"),
          file("src/components/Card.ts", "Card.ts", "8 KB"),
          file("src/components/Dialog.ts", "Dialog.ts", "21 KB")
        ]
      },
      file("src/index.ts", "index.ts", "2 KB"),
      file(
        "src/a-file-with-a-name-long-enough-to-end-in-an-ellipsis.ts",
        "a-file-with-a-name-long-enough-to-end-in-an-ellipsis.ts",
        "1 KB"
      )
    ]
  },
  {
    id: "docs",
    label: "docs",
    icon: "folder",
    children: [file("docs/index.md", "index.md", "4 KB"), file("docs/guide.md", "guide.md", "9 KB")]
  },
  { id: "dist", label: "dist", icon: "folder", expandable: true, loading: true },
  { id: "private", label: "private", icon: "folder_off", disabled: true, children: [] },
  file("package.json", "package.json", "3 KB")
]

const places: ReadonlyArray<TreeItem> = [
  {
    id: "europe",
    label: "Europe",
    children: [
      {
        id: "france",
        label: "France",
        children: [
          { id: "paris", label: "Paris" },
          { id: "lyon", label: "Lyon" }
        ]
      },
      {
        id: "italy",
        label: "Italy",
        children: [
          { id: "rome", label: "Rome" },
          { id: "milan", label: "Milan" }
        ]
      }
    ]
  },
  {
    id: "asia",
    label: "Asia",
    children: [
      {
        id: "japan",
        label: "Japan",
        children: [
          { id: "tokyo", label: "Tokyo" },
          { id: "kyoto", label: "Kyoto" }
        ]
      }
    ]
  }
]

const Message = UiSchema.TaggedEnum({
  ActivatedFile: { id: Schema.String },
  SelectedPlace: { ids: Schema.Array(Schema.String) },
  CheckedPlaces: { ids: Schema.Array(Schema.String) }
})

const frame = { width: "100%", maxWidth: "360px", minWidth: "0" } as const

export const TreeViewsDemo = Html.component({
  name: "TreeViewsDemo",
  model: Schema.Struct({
    opened: Schema.String,
    place: Schema.Array(Schema.String),
    checked: Schema.Array(Schema.String)
  }),
  message: Message
}).make({
  init: () => ({ opened: "", place: ["paris"], checked: ["rome", "milan", "italy", "tokyo"] }),
  update: {
    ActivatedFile: ($, { id }) => $.evolve({ opened: () => id }),
    SelectedPlace: ($, { ids }) => $.evolve({ place: () => ids }),
    CheckedPlaces: ($, { ids }) => $.evolve({ checked: () => ids })
  },
  view: (h, model) => {
    const box = (name: string) => h.div.attr("data-demo", name).style(frame)
    return DemoPage(h, { title: "Tree views" }).children(
      DemoSection(h, {
        title: "Items that act",
        children: [
          box("files").children(
            TreeView(h, {
              key: "files",
              label: "Files",
              items: files,
              initialExpanded: ["src", "src/components", "dist"],
              onActivate: (id) => Message.ActivatedFile({ id })
            }),
            h.p.attr("data-demo", "opened").children(model.opened === "" ? "No file opened" : `Opened ${model.opened}`)
          )
        ]
      }),
      DemoSection(h, {
        title: "Single selection",
        children: [
          box("single").children(
            TreeView(h, {
              key: "single",
              label: "Places",
              items: places,
              initialExpanded: ["europe", "france"],
              selection: "single",
              selected: model.place,
              onSelect: (ids) => Message.SelectedPlace({ ids })
            })
          )
        ]
      }),
      DemoSection(h, {
        title: "Multiple selection",
        children: [
          box("multiple").children(
            TreeView(h, {
              key: "multiple",
              label: "Destinations",
              items: places,
              initialExpanded: ["europe", "italy", "asia"],
              selection: "multiple",
              selected: model.checked,
              onSelect: (ids) => Message.CheckedPlaces({ ids })
            })
          )
        ]
      }),
      DemoSection(h, {
        title: "Density",
        children: ([-1, -2, -3] as const).map((density) =>
          box(`density${density}`).children(
            TreeView(h, {
              key: `density${density}`,
              label: `Places at density ${density}`,
              items: places.slice(0, 1),
              initialExpanded: ["europe"],
              density
            })
          )
        )
      }),
      DemoSection(h, {
        title: "Right to left",
        children: [
          box("rtl").children(
            TreeView(h, {
              key: "rtl",
              label: "Places, right to left",
              items: places.slice(0, 1),
              initialExpanded: ["europe"],
              direction: "rtl"
            })
          )
        ]
      })
    )
  }
})

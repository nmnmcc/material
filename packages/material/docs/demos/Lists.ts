import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { RadioGroup as KitRadioGroup } from "effect/ui/kit"
import { Checkbox } from "@nmnmcc/material/Checkbox"
import { IconButton } from "@nmnmcc/material/IconButton"
import {
  InteractiveList,
  List,
  ListAccordion,
  ListAccordionItem,
  type ListDensity,
  type ListEntry,
  ListIcon,
  ListImage,
  ListItem,
  ListItemButton,
  ListItemLabel,
  ListItemLink,
  ListItemMultiAction,
  type ListLines,
  ListMonogram,
  ListSortable,
  type ListSwipeAction,
  ListSwipeItem,
  ListVideo
} from "@nmnmcc/material/List"
import { Radio } from "@nmnmcc/material/Radio"
import { Switch } from "@nmnmcc/material/Switch"
import { className } from "@nmnmcc/material/Typography"
import { DemoPage, DemoSection } from "./DemoPage.ts"

const ListsDemoMessage = UiSchema.TaggedEnum({
  PressedRow: { id: Schema.String },
  SelectedSingle: { selected: Schema.Array(Schema.String) },
  SelectedMultiple: { selected: Schema.Array(Schema.String) },
  ToggledCheck: { id: Schema.String, checked: Schema.Boolean },
  ToggledSetting: { id: Schema.String, checked: Schema.Boolean },
  ToggledSection: { open: Schema.Array(Schema.String) },
  PressedSwipeAction: { row: Schema.String, action: Schema.String },
  PickedRingtone: { value: Schema.String },
  ReorderedTasks: { from: Schema.Finite, to: Schema.Finite }
})

const Model = Schema.Struct({
  last: Schema.String,
  single: Schema.Array(Schema.String),
  multiple: Schema.Array(Schema.String),
  checks: Schema.Array(Schema.String),
  settings: Schema.Array(Schema.String),
  open: Schema.Array(Schema.String),
  ringtone: Schema.String,
  tasks: Schema.Array(Schema.String)
})

const column = { display: "flex", flexDirection: "column", gap: "8px", width: "280px" } as const
const surface = {
  backgroundColor: "var(--md-sys-color-surface-container)",
  padding: "16px",
  borderRadius: "var(--md-sys-shape-corner-extra-large)"
} as const

const toggle = (list: ReadonlyArray<string>, id: string, on: boolean) =>
  on ? [...list.filter((x) => x !== id), id] : list.filter((x) => x !== id)

const caption = <M>(h: Html.H<M>, text: string) =>
  h.span.class(className("labelMedium")).style({ color: "var(--md-sys-color-on-surface-variant)" }).children(text)

const fruits: ReadonlyArray<ListEntry> = [
  { id: "apple" },
  { id: "banana" },
  { id: "cherry", disabled: true },
  { id: "dragonfruit" },
  { id: "elderberry" }
]

const swipeActions: ReadonlyArray<ListSwipeAction> = [
  { id: "star", icon: "star", label: "Star" },
  { id: "snooze", icon: "schedule", label: "Snooze" },
  { id: "archive", icon: "archive", label: "Archive" }
]

const playlists = ["Focus", "Commute"]

const densities: ReadonlyArray<ListDensity> = [0, -2, -4]

export const ListsDemo = Html.component({
  name: "ListsDemo",
  model: Model,
  message: ListsDemoMessage
}).make({
  init: () => ({
    last: "",
    single: ["banana"],
    multiple: ["apple"],
    checks: ["wifi"],
    settings: ["dark"],
    open: ["general"],
    ringtone: "Chime",
    tasks: ["Water the plants", "Call the bank", "Book flights"]
  }),
  update: {
    PressedRow: ($, { id }) => $.evolve({ last: () => id }),
    SelectedSingle: ($, { selected }) => $.evolve({ single: () => selected }),
    SelectedMultiple: ($, { selected }) => $.evolve({ multiple: () => selected }),
    ToggledCheck: ($, { checked, id }) => $.evolve({ checks: (list) => toggle(list, id, checked) }),
    ToggledSetting: ($, { checked, id }) => $.evolve({ settings: (list) => toggle(list, id, checked) }),
    ToggledSection: ($, { open }) => $.evolve({ open: () => open }),
    PressedSwipeAction: ($, { action, row }) => $.evolve({ last: () => `${action} ${row}` }),
    PickedRingtone: ($, { value }) => $.evolve({ ringtone: () => value }),
    ReorderedTasks: ($, { from, to }) =>
      $.evolve({
        tasks: (tasks) => {
          const next = tasks.filter((_, index) => index !== from)
          next.splice(to, 0, tasks[from]!)
          return next
        }
      })
  },
  view: (h, model) =>
    DemoPage(h, { title: "Lists" }).children(
      DemoSection(h, {
        title: "List item states",
        children: [
          h.div.style(column).children(
            caption(h, "Enabled, selected, disabled, dragged"),
            List(h)
              .attr("data-demo", "states")
              .children(
                ListItem(h, {
                  headline: "Enabled",
                  overline: "Overline",
                  supportingText: "Supporting line text",
                  leading: [ListIcon(h, "star")],
                  trailing: [ListIcon(h, "arrow_right")],
                  trailingText: "⌘C"
                }).attr("data-demo", "item-enabled"),
                ListItem(h, {
                  headline: "Selected",
                  overline: "Overline",
                  supportingText: "Supporting line text",
                  leading: [ListIcon(h, "star")],
                  trailing: [ListIcon(h, "arrow_right")],
                  trailingText: "⌘C",
                  selected: true
                }).attr("data-demo", "item-selected"),
                ListItem(h, {
                  headline: "Disabled",
                  overline: "Overline",
                  supportingText: "Supporting line text",
                  leading: [ListIcon(h, "star")],
                  trailing: [ListIcon(h, "arrow_right")],
                  trailingText: "⌘C",
                  disabled: true
                }).attr("data-demo", "item-disabled"),
                ListItem(h, {
                  headline: "Disabled and selected",
                  leading: [ListIcon(h, "star")],
                  trailing: [ListIcon(h, "arrow_right")],
                  selected: true,
                  disabled: true
                }).attr("data-demo", "item-disabled-selected"),
                ListItem(h, {
                  headline: "Dragged",
                  overline: "Overline",
                  supportingText: "Supporting line text",
                  leading: [ListIcon(h, "drag_handle")],
                  trailing: [ListIcon(h, "arrow_right")],
                  dragged: true
                }).attr("data-demo", "item-dragged")
              )
          ),
          h.div.style(column).children(
            caption(h, "Middle and top aligned"),
            List(h).children(
              ListItem(h, {
                headline: "Middle aligned",
                supportingText: "Supporting text that is long enough to wrap onto a second line",
                leading: [ListIcon(h, "star")],
                trailing: [ListIcon(h, "arrow_right")]
              }).attr("data-demo", "item-middle"),
              ListItem(h, {
                headline: "Top aligned",
                supportingText: "Supporting text that is long enough to wrap onto a second line",
                leading: [ListIcon(h, "star")],
                trailing: [ListIcon(h, "arrow_right")],
                alignment: "top"
              }).attr("data-demo", "item-top")
            )
          )
        ]
      }),
      DemoSection(h, {
        title: "Interactive list (roving focus)",
        children: [
          h.div.style(column).children(
            caption(h, model.last === "" ? "Tab in, then use the arrow keys." : `Pressed: ${model.last}`),
            InteractiveList(h, {
              key: "actions",
              props: { items: [{ id: "inbox" }, { id: "starred" }, { id: "sent" }, { id: "spam", disabled: true }] },
              view: (list) =>
                List(h, { element: list.list(h.ul), label: "Mailboxes" })
                  .attr("data-demo", "interactive")
                  .children(
                    ...(
                      [
                        ["inbox", "Inbox", "inbox", "24"],
                        ["starred", "Starred", "star", ""],
                        ["sent", "Sent", "send", ""],
                        ["spam", "Spam", "report", ""]
                      ] as const
                    ).map(([id, headline, icon, count]) =>
                      ListItemButton(h, {
                        element: list.item(h.button, { id, disabled: id === "spam" }),
                        headline,
                        leading: [ListIcon(h, icon)],
                        trailingText: count === "" ? undefined : count,
                        disabled: id === "spam",
                        onPress: ListsDemoMessage.PressedRow({ id })
                      }).key(id)
                    )
                  )
            })
          )
        ]
      }),
      DemoSection(h, {
        title: "Segmented",
        children: [
          h.div.style({ ...column, ...surface }).children(
            caption(h, "Single selection listbox"),
            InteractiveList(h, {
              key: "single",
              props: { items: fruits, selection: "single", selected: model.single },
              onEmit: { Selected: ({ selected }) => ListsDemoMessage.SelectedSingle({ selected }) },
              view: (list) =>
                List(h, { element: list.list(h.ul), variant: "segmented", label: "Fruit" })
                  .attr("data-demo", "segmented")
                  .children(
                    ...fruits.map((fruit) =>
                      ListItem(h, {
                        element: list.option(h.li, fruit),
                        headline: `${fruit.id[0]!.toUpperCase()}${fruit.id.slice(1)}`,
                        leading: [ListIcon(h, "nutrition")],
                        trailing: list.isSelected(fruit.id) ? [ListIcon(h, "check")] : [],
                        disabled: fruit.disabled
                      }).key(fruit.id)
                    )
                  )
            })
          ),
          h.div.style({ ...column, ...surface }).children(
            caption(h, "Multiple selection listbox (Shift+arrows, Ctrl+A)"),
            InteractiveList(h, {
              key: "multiple",
              props: { items: fruits, selection: "multiple", selected: model.multiple },
              onEmit: { Selected: ({ selected }) => ListsDemoMessage.SelectedMultiple({ selected }) },
              view: (list) =>
                List(h, { element: list.list(h.ul), variant: "segmented", label: "Fruit basket" })
                  .attr("data-demo", "multiple")
                  .children(
                    ...fruits.map((fruit) =>
                      ListItem(h, {
                        element: list.option(h.li, fruit),
                        headline: `${fruit.id[0]!.toUpperCase()}${fruit.id.slice(1)}`,
                        supportingText: list.isSelected(fruit.id) ? "In the basket" : "Not picked",
                        leading: [ListImage(h)],
                        disabled: fruit.disabled
                      }).key(fruit.id)
                    )
                  )
            })
          )
        ]
      }),
      DemoSection(h, {
        title: "Controls",
        children: [
          h.div.style(column).children(
            caption(h, "Leading checkbox, trailing switch"),
            List(h, { label: "Connections" })
              .attr("data-demo", "controls")
              .children(
                ...(
                  [
                    ["wifi", "Wi-Fi", "Home network"],
                    ["bluetooth", "Bluetooth", "2 devices"]
                  ] as const
                ).map(([id, headline, supportingText]) =>
                  ListItemLabel(h, {
                    headline,
                    supportingText,
                    leading: [
                      Checkbox(h, {
                        key: id,
                        checked: model.checks.includes(id),
                        onToggle: (checked) => ListsDemoMessage.ToggledCheck({ id, checked })
                      })
                    ]
                  }).key(id)
                ),
                // Switch takes no `key` yet, so a view can hold only one.
                ListItemLabel(h, {
                  headline: "Dark theme",
                  leading: [ListIcon(h, "dark_mode")],
                  trailing: [
                    Switch(h, {
                      checked: model.settings.includes("dark"),
                      onToggle: (checked) => ListsDemoMessage.ToggledSetting({ id: "dark", checked })
                    })
                  ]
                }),
                ListItemLabel(h, {
                  headline: "Disabled",
                  leading: [Checkbox(h, { key: "disabled", checked: true, disabled: true })],
                  disabled: true
                })
              )
          ),
          h.div.style(column).children(
            caption(h, "Leading media"),
            List(h)
              .attr("data-demo", "media")
              .children(
                ListItem(h, {
                  headline: "Monogram",
                  supportingText: "Supporting text",
                  leading: [ListMonogram(h, { initial: "A" })]
                }),
                ListItem(h, { headline: "Image", supportingText: "Supporting text", leading: [ListImage(h)] }).attr(
                  "data-demo",
                  "item-image"
                ),
                ListItem(h, { headline: "Image, selected", leading: [ListImage(h)], selected: true }),
                ListItem(h, { headline: "Video", supportingText: "Supporting text", leading: [ListVideo(h)] }).attr(
                  "data-demo",
                  "item-video"
                ),
                ListItem(h, {
                  headline: "Small video",
                  supportingText: "Supporting text",
                  leading: [ListVideo(h, { size: "small" })]
                }).attr("data-demo", "item-video-small")
              )
          )
        ]
      }),
      DemoSection(h, {
        title: "Single selection with radio buttons",
        children: [
          h.div.style(column).children(
            KitRadioGroup(h, {
              key: "ringtone",
              props: { value: model.ringtone, items: ["Chime", "Bell", "Silent"].map((value) => ({ value })) },
              onEmit: { Picked: ({ value }) => ListsDemoMessage.PickedRingtone({ value }) },
              view: (group) =>
                group
                  .root(h.div.attr("aria-label", "Ringtone"))
                  .attr("data-demo", "radios")
                  .children(
                    List(h, { variant: "segmented" }).children(
                      ...["Chime", "Bell", "Silent"].map((value) =>
                        ListItemLabel(h, {
                          headline: value,
                          selected: model.ringtone === value,
                          leading: [Radio(h, group, { value })]
                        }).key(value)
                      )
                    )
                  )
            })
          )
        ]
      }),
      DemoSection(h, {
        title: "Secondary actions",
        children: [
          h.div.style({ ...column, ...surface }).children(
            InteractiveList(h, {
              key: "playlists",
              // Every action, in order, so the arrows visit them all.
              props: { items: playlists.flatMap((name) => [{ id: name }, { id: `${name}-more` }]) },
              view: (list) =>
                List(h, { element: list.list(h.ul), variant: "segmented", label: "Playlists" })
                  .attr("data-demo", "multi-action")
                  .children(
                    ...playlists.map((name) =>
                      ListItemMultiAction(h, {
                        element: list.item(h.button, { id: name }),
                        headline: name,
                        supportingText: "Playlist",
                        leading: [ListIcon(h, "library_music")],
                        trailing: [
                          list.item(IconButton(h, { icon: "more_vert", ariaLabel: `More options for ${name}` }), {
                            id: `${name}-more`
                          })
                        ],
                        onPress: ListsDemoMessage.PressedRow({ id: name })
                      }).key(name)
                    )
                  )
            })
          )
        ]
      }),
      DemoSection(h, {
        title: "Drag to reorder",
        children: [
          h.div
            .style({ ...column, ...surface })
            .attr("data-demo", "sortable")
            .children(
              ListSortable(h, {
                key: "tasks",
                variant: "segmented",
                label: "Tasks",
                items: model.tasks.map((task) => ({ id: task, headline: task })),
                onReorder: (from, to) => ListsDemoMessage.ReorderedTasks({ from, to })
              })
            )
        ]
      }),
      DemoSection(h, {
        title: "Expandable",
        children: [
          h.div
            .style({ ...column, ...surface })
            .attr("data-demo", "accordion")
            .children(
              ListAccordion(h, {
                key: "settings",
                variant: "segmented",
                value: model.open,
                multiple: true,
                onToggle: (open) => ListsDemoMessage.ToggledSection({ open }),
                children: (
                  [
                    ["general", "General", "settings"],
                    ["privacy", "Privacy", "lock"],
                    ["about", "About", "info"]
                  ] as const
                ).map(([value, headline, icon]) =>
                  ListAccordionItem(h, {
                    value,
                    headline,
                    leading: [ListIcon(h, icon)],
                    children: [
                      ListItem(h, { element: h.div, interactive: false, headline: `${headline} option one` }),
                      ListItem(h, { element: h.div, interactive: false, headline: `${headline} option two` })
                    ]
                  })
                )
              })
            )
        ]
      }),
      DemoSection(h, {
        title: "Swipe to reveal",
        children: [
          h.div.style({ ...column, ...surface }).children(
            caption(h, model.last === "" ? "Swipe a row towards its start." : `Last: ${model.last}`),
            List(h, { variant: "segmented", label: "Messages" })
              .attr("data-demo", "swipe")
              .children(
                ...["Lunch?", "Build failed", "Weekly report"].map((subject) =>
                  ListSwipeItem(h, {
                    key: subject,
                    props: { actions: swipeActions },
                    onEmit: {
                      PressedAction: ({ id }) => ListsDemoMessage.PressedSwipeAction({ row: subject, action: id })
                    },
                    slots: {
                      item: ListItem(h, {
                        element: h.div,
                        interactive: false,
                        headline: subject,
                        supportingText: "Swipe for actions",
                        leading: [ListIcon(h, "mail")],
                        trailing: [ListIcon(h, "chevron_left")]
                      })
                    }
                  })
                )
              )
          )
        ]
      }),
      DemoSection(h, {
        title: "Dividers and links",
        children: [
          h.div.style(column).children(
            List(h, { dividers: true, label: "Pages" })
              .attr("data-demo", "dividers")
              .children(
                ListItemLink(h, { href: "/lists", headline: "Lists", leading: [ListIcon(h, "list")], current: true }),
                ListItemLink(h, { href: "/cards", headline: "Cards", leading: [ListIcon(h, "dashboard")] }),
                ListItemLink(h, { href: "/dividers", headline: "Dividers", leading: [ListIcon(h, "horizontal_rule")] }),
                ListItemLink(h, {
                  href: "/badges",
                  headline: "Badges",
                  leading: [ListIcon(h, "notifications")],
                  disabled: true
                })
              )
          )
        ]
      }),
      ...densities.map((density) =>
        DemoSection(h, {
          title: `Baseline · density ${density}`,
          children: ([1, 2, 3] as ReadonlyArray<ListLines>).map((lines) =>
            List(h, { style: "baseline", density, dividers: true })
              .attr("data-demo", `baseline-${-density}-${lines}`)
              .style({ width: "360px" })
              .children(
                ListItem(h, {
                  headline: "List item",
                  overline: lines === 3 ? "Overline" : undefined,
                  supportingText:
                    lines === 1 ? undefined : "Supporting line text lorem ipsum dolor sit amet, consectetur",
                  leading: [ListIcon(h, "person")],
                  trailing: [ListIcon(h, "arrow_right")],
                  lines
                }).attr("data-demo", `baseline-${-density}-${lines}-icon`),
                ListItem(h, {
                  headline: "List item",
                  overline: lines === 3 ? "Overline" : undefined,
                  supportingText:
                    lines === 1 ? undefined : "Supporting line text lorem ipsum dolor sit amet, consectetur",
                  leading: [ListMonogram(h, { initial: "A" })],
                  trailing: [ListIcon(h, "arrow_right")],
                  trailingText: "100+",
                  lines
                }).attr("data-demo", `baseline-${-density}-${lines}-monogram`),
                ListItem(h, {
                  headline: "List item",
                  supportingText: lines === 1 ? undefined : "Supporting line text",
                  leading: [ListImage(h)],
                  lines
                }).attr("data-demo", `baseline-${-density}-${lines}-image`),
                ListItem(h, {
                  headline: "List item",
                  supportingText: lines === 1 ? undefined : "Supporting line text",
                  leading: [ListVideo(h)],
                  lines
                }).attr("data-demo", `baseline-${-density}-${lines}-video`)
              )
          )
        })
      )
    )
})

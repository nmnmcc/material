import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import {
  AssistChip,
  type ChipSetItem,
  ChipSet,
  type ChipStyle,
  FilterChip,
  InputChip,
  SuggestionChip
} from "@nmnmcc/material/Chip"
import { DemoPage, DemoSection } from "./DemoPage.ts"

// Stand-ins for a website's favicon, a brand logo and a person's photo.
const svg = (body: string) =>
  `data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24">${body}</svg>`)}`
const favicon = svg(
  `<rect width="24" height="24" fill="#202124"/><path d="M7 5h4v14H7zM13 5h4v14h-4z" fill="#e50914"/>`
)
const logo = svg(
  `<circle cx="12" cy="12" r="11" fill="#4285f4"/><path d="M12 1a11 11 0 0 1 11 11H12z" fill="#ea4335"/><path d="M1 12A11 11 0 0 1 12 1v11z" fill="#fbbc04"/><path d="M12 23A11 11 0 0 1 1 12h11z" fill="#34a853"/><circle cx="12" cy="12" r="5" fill="#fff"/>`
)
const avatar = (hue: number) =>
  svg(
    `<rect width="24" height="24" fill="hsl(${hue} 45% 55%)"/><circle cx="12" cy="9.5" r="4" fill="#fff"/><path d="M4 22a8 7 0 0 1 16 0z" fill="#fff"/>`
  )

const ChipsDemoMessage = UiSchema.TaggedEnum({
  ToggledChip: { id: Schema.String, selected: Schema.Boolean },
  PressedChip: { id: Schema.String },
  RemovedChip: { id: Schema.String },
  ToggledSetChip: { value: Schema.String, selected: Schema.Boolean },
  RequestedRemoveSetChip: { value: Schema.String },
  PressedSetChip: { value: Schema.String },
  PickedFirmness: { value: Schema.String }
})

const styles: ReadonlyArray<ChipStyle> = ["outlined", "elevated"]
const cuisines = ["Italian", "Japanese", "Mexican", "Indian", "Thai", "Greek", "Korean", "French"]
const people = [
  { value: "ada", label: "Ada", hue: 20 },
  { value: "grace", label: "Grace", hue: 200 },
  { value: "alan", label: "Alan", hue: 120 },
  { value: "edsger", label: "Edsger", hue: 280 }
]

const toggle = (id: string) => (selected: boolean) => ChipsDemoMessage.ToggledChip({ id, selected })

const press = (id: string) => ChipsDemoMessage.PressedChip({ id })

export const ChipsDemo = Html.component({
  name: "ChipsDemo",
  model: Schema.Struct({
    selected: Schema.Array(Schema.String),
    removed: Schema.Array(Schema.String),
    presses: Schema.Finite,
    firmness: Schema.String
  }),
  message: ChipsDemoMessage
}).make({
  init: () => ({
    selected: [
      "filter-outlined-icon-on",
      "filter-elevated-icon-on",
      "filter-outlined-label-on",
      "filter-elevated-label-on",
      "input-label-remove",
      "input-avatar-remove",
      "set-Japanese",
      "set-ada"
    ],
    removed: [],
    presses: 0,
    firmness: "Extra soft"
  }),
  update: {
    ToggledChip: ($, { id, selected }) =>
      $.evolve({ selected: (s) => (selected ? [...s, id] : s.filter((x) => x !== id)) }),
    PressedChip: ($) => $.evolve({ presses: (n) => n + 1 }),
    RemovedChip: ($, { id }) => $.evolve({ removed: (r) => [...r, id] }),
    ToggledSetChip: ($, { selected, value }) =>
      $.evolve({ selected: (s) => (selected ? [...s, `set-${value}`] : s.filter((x) => x !== `set-${value}`)) }),
    RequestedRemoveSetChip: ($, { value }) => $.evolve({ removed: (r) => [...r, `set-${value}`] }),
    PressedSetChip: ($) => $.evolve({ presses: (n) => n + 1 }),
    PickedFirmness: ($, { value }) => $.evolve({ firmness: () => value })
  },
  view: (h, model) => {
    const isOn = (id: string) => model.selected.includes(id)
    const filterSet: ReadonlyArray<ChipSetItem> = cuisines.map((label) => ({
      _tag: "Filter" as const,
      value: label,
      label,
      selected: isOn(`set-${label}`)
    }))
    const assistSet: ReadonlyArray<ChipSetItem> = [
      { _tag: "Assist", value: "directions", label: "Directions", icon: "directions" },
      { _tag: "Assist", value: "call", label: "Call", icon: "call" },
      { _tag: "Assist", value: "website", label: "Website", favicon, href: "/chips" },
      { _tag: "Assist", value: "share", label: "Share", icon: "share" },
      { _tag: "Assist", value: "save", label: "Save", icon: "bookmark" },
      { _tag: "Assist", value: "menu", label: "Menu", icon: "restaurant_menu" },
      { _tag: "Assist", value: "hours", label: "Opening hours", icon: "schedule" },
      { _tag: "Assist", value: "photos", label: "Photos", icon: "photo_library" },
      { _tag: "Assist", value: "reviews", label: "Reviews", icon: "reviews" }
    ]
    const inputSet: ReadonlyArray<ChipSetItem> = people
      .filter((p) => !model.removed.includes(`set-${p.value}`))
      .map((p) => ({ _tag: "Input" as const, value: p.value, label: p.label, avatar: avatar(p.hue), removeOnly: true }))
    const suggestionSet: ReadonlyArray<ChipSetItem> = ["Sounds good", "On my way", "Can we talk later?", "Thanks!"].map(
      (label) => ({ _tag: "Suggestion" as const, value: label, label })
    )
    const inputs = [
      { id: "input-label", label: "Label" },
      { id: "input-icon", label: "Label", icon: "local_taxi" },
      { id: "input-avatar", label: "Label", avatar: avatar(20) }
    ] as const

    return DemoPage(h, { title: "Chips" }).children(
      ...styles.map((style) =>
        DemoSection(h, {
          title: `Assist · ${style}`,
          id: `chips-assist-${style}`,
          children: [
            AssistChip(h, { label: "Label", style, onPress: press("a") }).attrs({
              "data-demo": `assist-${style}-label`
            }),
            AssistChip(h, { label: "Label", icon: "local_taxi", style, onPress: press("a") }).attrs({
              "data-demo": `assist-${style}-icon`
            }),
            AssistChip(h, { label: "Label", favicon, style, onPress: press("a") }).attrs({
              "data-demo": `assist-${style}-favicon`
            }),
            AssistChip(h, { label: "Label", logo, style, onPress: press("a") }).attrs({
              "data-demo": `assist-${style}-logo`
            }),
            AssistChip(h, { label: "Label", icon: "local_taxi", style, disabled: true }).attrs({
              "data-demo": `assist-${style}-disabled`
            }),
            AssistChip(h, { label: "Disabled", logo, style, disabled: true }),
            AssistChip(h, { label: "Open the guidelines", icon: "open_in_new", style, href: "/chips" })
          ]
        })
      ),
      ...styles.map((style) =>
        DemoSection(h, {
          title: `Filter · ${style}`,
          id: `chips-filter-${style}`,
          children: [
            ...(["label", "icon"] as const).flatMap((config) =>
              (["off", "on"] as const).map((state) => {
                const id = `filter-${style}-${config}-${state}`
                return FilterChip(h, {
                  label: "Label",
                  style,
                  icon: config === "icon" ? "local_taxi" : undefined,
                  selected: isOn(id),
                  onToggle: toggle(id)
                }).attrs({ "data-demo": id })
              })
            ),
            FilterChip(h, {
              label: "Label",
              style,
              trailingIcon: "arrow_drop_down",
              selected: isOn(`filter-${style}-menu`),
              onToggle: toggle(`filter-${style}-menu`)
            }).attrs({ "data-demo": `filter-${style}-menu` }),
            FilterChip(h, { label: "Label", style, selected: false, disabled: true }).attrs({
              "data-demo": `filter-${style}-disabled`
            }),
            FilterChip(h, { label: "Label", style, selected: true, disabled: true }).attrs({
              "data-demo": `filter-${style}-disabled-selected`
            })
          ]
        })
      ),
      DemoSection(h, {
        title: "Input",
        id: "chips-input",
        children: [
          ...inputs.flatMap((config) =>
            [false, true].map((removable) => {
              const id = `${config.id}${removable ? "-remove" : ""}`
              return model.removed.includes(id)
                ? null
                : InputChip(h, {
                    label: config.label,
                    icon: "icon" in config ? config.icon : undefined,
                    avatar: "avatar" in config ? config.avatar : undefined,
                    selected: isOn(id),
                    onToggle: toggle(id),
                    onRemove: removable ? ChipsDemoMessage.RemovedChip({ id }) : undefined
                  }).attrs({ "data-demo": id })
            })
          ),
          InputChip(h, { label: "Disabled", icon: "local_taxi", disabled: true, onRemove: press("x") }).attrs({
            "data-demo": "input-disabled"
          })
        ]
      }),
      ...styles.map((style) =>
        DemoSection(h, {
          title: `Suggestion · ${style}`,
          id: `chips-suggestion-${style}`,
          children: [
            SuggestionChip(h, { label: "Label", style, onPress: press("s") }).attrs({
              "data-demo": `suggestion-${style}-label`
            }),
            SuggestionChip(h, { label: "Label", icon: "local_taxi", style, onPress: press("s") }).attrs({
              "data-demo": `suggestion-${style}-icon`
            }),
            SuggestionChip(h, {
              label: "Selectable",
              icon: "local_taxi",
              style,
              selected: isOn(`suggestion-${style}`),
              onToggle: toggle(`suggestion-${style}`)
            }).attrs({ "data-demo": `suggestion-${style}-selectable` }),
            SuggestionChip(h, { label: "Label", style, disabled: true }).attrs({
              "data-demo": `suggestion-${style}-disabled`
            })
          ]
        })
      ),
      DemoSection(h, {
        title: "Chip groups",
        id: "chips-sets",
        children: [
          h.div
            .class("demo-column")
            .style({ width: "360px", alignItems: "stretch" })
            .children(
              h.div.attr("data-demo", "set-filter").children(
                ChipSet(h, {
                  key: "filters",
                  props: { label: "Cuisine", chips: filterSet, layout: "wrap" },
                  onEmit: {
                    Toggled: ({ selected, value }) => ChipsDemoMessage.ToggledSetChip({ value, selected }),
                    Pressed: ({ value }) => ChipsDemoMessage.PressedSetChip({ value }),
                    RequestedRemove: ({ value }) => ChipsDemoMessage.RequestedRemoveSetChip({ value })
                  }
                })
              ),
              h.div.attr("data-demo", "set-assist").children(
                ChipSet(h, {
                  key: "assist",
                  props: { label: "Place actions", chips: assistSet, layout: "scroll" },
                  onEmit: {
                    Toggled: ({ selected, value }) => ChipsDemoMessage.ToggledSetChip({ value, selected }),
                    Pressed: ({ value }) => ChipsDemoMessage.PressedSetChip({ value }),
                    RequestedRemove: ({ value }) => ChipsDemoMessage.RequestedRemoveSetChip({ value })
                  }
                })
              ),
              h.div.attr("data-demo", "set-input").children(
                ChipSet(h, {
                  key: "people",
                  props: { label: "Recipients", chips: inputSet, layout: "wrap" },
                  onEmit: {
                    Toggled: ({ selected, value }) => ChipsDemoMessage.ToggledSetChip({ value, selected }),
                    Pressed: ({ value }) => ChipsDemoMessage.PressedSetChip({ value }),
                    RequestedRemove: ({ value }) => ChipsDemoMessage.RequestedRemoveSetChip({ value })
                  }
                })
              ),
              h.div.attr("data-demo", "set-suggestion").children(
                ChipSet(h, {
                  key: "replies",
                  props: { label: "Suggested replies", chips: suggestionSet, layout: "scroll" },
                  onEmit: {
                    Toggled: ({ selected, value }) => ChipsDemoMessage.ToggledSetChip({ value, selected }),
                    Pressed: ({ value }) => ChipsDemoMessage.PressedSetChip({ value }),
                    RequestedRemove: ({ value }) => ChipsDemoMessage.RequestedRemoveSetChip({ value })
                  }
                })
              )
            )
        ]
      }),
      DemoSection(h, {
        title: "Single select",
        id: "chips-single",
        children: [
          h.div.attr("data-demo", "set-single").children(
            ChipSet(h, {
              key: "single",
              props: {
                label: "Select type",
                selection: "single",
                chips: ["Extra soft", "Soft", "Medium", "Hard"].map((label): ChipSetItem => ({
                  _tag: "Filter",
                  value: label,
                  label,
                  selected: model.firmness === label
                }))
              },
              onEmit: {
                Toggled: ({ value }) => ChipsDemoMessage.PickedFirmness({ value }),
                Pressed: ({ value }) => ChipsDemoMessage.PressedSetChip({ value }),
                RequestedRemove: ({ value }) => ChipsDemoMessage.RequestedRemoveSetChip({ value })
              }
            })
          )
        ]
      }),
      DemoSection(h, {
        title: "Filter and input · baseline",
        id: "chips-baseline",
        children: [
          ...(["off", "on"] as const).map((state) => {
            const id = `baseline-filter-${state}`
            return FilterChip(h, {
              label: "Label",
              variant: "baseline",
              icon: "local_taxi",
              selected: isOn(id),
              onToggle: toggle(id)
            }).attrs({ "data-demo": id })
          }),
          InputChip(h, {
            label: "Label",
            variant: "baseline",
            icon: "local_taxi",
            selected: isOn("baseline-input"),
            onToggle: toggle("baseline-input"),
            onRemove: press("b")
          }).attrs({ "data-demo": "baseline-input" })
        ]
      }),
      DemoSection(h, {
        title: "Dragged",
        id: "chips-dragged",
        children: [
          AssistChip(h, { label: "Label", dragged: true }).attrs({ "data-demo": "dragged-assist-outlined" }),
          AssistChip(h, { label: "Label", style: "elevated", dragged: true }).attrs({
            "data-demo": "dragged-assist-elevated"
          }),
          FilterChip(h, { label: "Label", selected: false, dragged: true }).attrs({ "data-demo": "dragged-filter" }),
          FilterChip(h, { label: "Label", selected: true, dragged: true }).attrs({
            "data-demo": "dragged-filter-selected"
          }),
          SuggestionChip(h, { label: "Label", dragged: true }).attrs({ "data-demo": "dragged-suggestion" }),
          InputChip(h, { label: "Label", dragged: true, onRemove: press("d") }).attrs({ "data-demo": "dragged-input" })
        ]
      }),
      h.p.attr("role", "status").children(`Pressed ${model.presses} times`)
    )
  }
})

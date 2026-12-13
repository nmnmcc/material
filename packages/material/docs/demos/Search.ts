import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { Search, type SearchLayout, type SearchSuggestion, type SearchViewStyle } from "@nmnmcc/material/Search"
import { className } from "@nmnmcc/material/Typography"
import { DemoPage, DemoSection } from "./DemoPage.ts"

const SearchDemoMessage = UiSchema.TaggedEnum({
  RequestedOpen: { id: Schema.String },
  RequestedClose: { id: Schema.String },
  UpdatedQuery: { id: Schema.String, query: Schema.String },
  PickedSuggestion: { id: Schema.String, value: Schema.String },
  SubmittedSearch: { id: Schema.String, query: Schema.String },
  PressedAction: { label: Schema.String }
})

const Model = Schema.Struct({
  queries: Schema.Record(Schema.String, Schema.String),
  open: Schema.NullOr(Schema.String),
  last: Schema.String
})

const suggestions: ReadonlyArray<SearchSuggestion> = [
  { value: "recent-1", label: "Material 3 Expressive", icon: "history", trailingIcon: "north_west" },
  { value: "recent-2", label: "Motion springs", icon: "history", trailingIcon: "north_west" },
  {
    value: "lisbon",
    label: "Lisbon",
    supportingText: "Portugal",
    icon: "location_on",
    trailingIcon: "north_west"
  },
  {
    value: "lima",
    label: "Lima",
    supportingText: "Peru",
    icon: "location_on",
    trailingIcon: "north_west"
  },
  {
    value: "lyon",
    label: "Lyon",
    supportingText: "France",
    icon: "location_on",
    trailingIcon: "north_west"
  }
]

const avatar = <M>(h: Html.H<M>) =>
  h.span
    .class(className("titleMedium"))
    .attr("aria-hidden", "true")
    .style({
      display: "grid",
      placeItems: "center",
      background: "var(--md-sys-color-primary-container)",
      color: "var(--md-sys-color-on-primary-container)"
    })
    .children("A")

export const SearchDemo = Html.component({
  name: "SearchDemo",
  model: Model,
  message: SearchDemoMessage
}).make({
  init: () => ({ queries: { "bar-query": "Material 3" }, open: null, last: "" }),
  update: {
    RequestedOpen: ($, { id }) => $.evolve({ open: () => id }),
    RequestedClose: ($, { id }) => $.evolve({ open: (open) => (open === id ? null : open) }),
    UpdatedQuery: ($, { id, query }) => $.evolve({ queries: (queries) => ({ ...queries, [id]: query }) }),
    PickedSuggestion: ($, { id, value }) => {
      const label = suggestions.find((s) => s.value === value)?.label ?? value
      return $.evolve({ queries: (queries) => ({ ...queries, [id]: label }), last: () => `Picked ${label}` })
    },
    SubmittedSearch: ($, { id, query }) =>
      $.evolve({ open: (open) => (open === id ? null : open), last: () => `Searched for “${query}”` }),
    PressedAction: ($, { label }) => $.evolve({ last: () => `Pressed ${label}` })
  },
  view: (h, model) => {
    const search = (
      id: string,
      options: {
        readonly layout?: SearchLayout
        readonly viewStyle?: SearchViewStyle
        readonly avatar?: boolean
        readonly actions?: number
        readonly disabled?: boolean
        readonly leadingMenu?: boolean
      } = {}
    ) => {
      const actions = [
        { icon: "mic", label: "Voice search", onPress: SearchDemoMessage.PressedAction({ label: "Voice search" }) },
        { icon: "more_vert", label: "More", onPress: SearchDemoMessage.PressedAction({ label: "More" }) }
      ].slice(0, options.actions ?? 0)
      return h.div
        .attr("data-demo", id)
        .style({ inlineSize: "100%", maxInlineSize: "720px" })
        .children(
          Search(h, {
            key: id,
            label: "Search places",
            placeholder: "Hinted search text",
            query: model.queries[id] ?? "",
            open: model.open === id,
            suggestions,
            filter: "contains",
            layout: options.layout,
            viewStyle: options.viewStyle,
            disabled: options.disabled,
            leading:
              options.leadingMenu === true
                ? { icon: "menu", label: "Open menu", onPress: SearchDemoMessage.PressedAction({ label: "Open menu" }) }
                : undefined,
            actions,
            avatar: options.avatar === true ? [avatar(h)] : undefined,
            viewActions:
              options.layout === "docked" || options.layout === undefined
                ? []
                : [
                    {
                      icon: "mic",
                      label: "Voice search",
                      onPress: SearchDemoMessage.PressedAction({ label: "Voice search" })
                    }
                  ],
            emptyText: "No suggestions",
            onRequestOpen: SearchDemoMessage.RequestedOpen({ id }),
            onRequestClose: SearchDemoMessage.RequestedClose({ id }),
            onUpdate: (query) => SearchDemoMessage.UpdatedQuery({ id, query }),
            onPick: (value) => SearchDemoMessage.PickedSuggestion({ id, value }),
            onSubmit: (query) => SearchDemoMessage.SubmittedSearch({ id, query })
          })
        )
    }

    return DemoPage(h, { title: "Search" }).children(
      DemoSection(h, {
        title: "Search bar",
        id: "search-bar",
        children: [
          search("bar"),
          search("bar-actions", { actions: 1, avatar: true }),
          search("bar-two-actions", { actions: 2, leadingMenu: true }),
          search("bar-query", { actions: 1 }),
          search("bar-disabled", { disabled: true, actions: 1 })
        ]
      }),
      DemoSection(h, {
        title: "Docked view · contained",
        id: "search-docked-contained",
        children: [search("docked-contained", { layout: "docked", viewStyle: "contained", actions: 1, avatar: true })]
      }),
      DemoSection(h, {
        title: "Docked view · divided (baseline)",
        id: "search-docked-divided",
        children: [search("docked-divided", { layout: "docked", viewStyle: "divided", actions: 1, avatar: true })]
      }),
      DemoSection(h, {
        title: "Full-screen view · contained",
        id: "search-full-screen-contained",
        children: [search("full-screen-contained", { layout: "fullScreen", viewStyle: "contained", avatar: true })]
      }),
      DemoSection(h, {
        title: "Full-screen view · divided (baseline)",
        id: "search-full-screen-divided",
        children: [search("full-screen-divided", { layout: "fullScreen", viewStyle: "divided", avatar: true })]
      }),
      DemoSection(h, {
        title: "Opened from elsewhere",
        id: "search-external",
        children: (["docked", "fullScreen"] as const).flatMap((layout) => {
          const id = `external-${layout}`
          return [
            h.button
              .attr("type", "button")
              .attr("data-demo", `open-${layout}`)
              .on("click", () => SearchDemoMessage.RequestedOpen({ id }))
              .children(layout === "docked" ? "Open docked search" : "Open full-screen search"),
            model.open === id ? h.div.key(id).children(search(id, { layout })) : null,
            // A search whose bar is already on the page.
            h.button
              .attr("type", "button")
              .attr("data-demo", `open-bar-${layout}`)
              .on("click", () =>
                SearchDemoMessage.RequestedOpen({
                  id: layout === "docked" ? "docked-contained" : "full-screen-contained"
                })
              )
              .children(layout === "docked" ? "Open the docked search above" : "Open the full-screen search above")
          ]
        })
      }),
      h.p.attr("role", "status").class(className("bodyMedium")).children(model.last)
    )
  }
})

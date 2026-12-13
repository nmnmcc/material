import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import {
  BottomAppBar,
  BottomAppBarScroll,
  initialBottomAppBarScroll,
  scrollBottomAppBar
} from "@nmnmcc/material/BottomAppBar"
import {
  expandedHeight,
  initialTopAppBarScroll,
  scrollTopAppBar,
  TopAppBar,
  type TopAppBarOptions,
  TopAppBarScroll,
  type TopAppBarScrollBehavior,
  type TopAppBarVariant
} from "@nmnmcc/material/TopAppBar"
import { DemoPage, DemoSection } from "./DemoPage.ts"

const AppBarsDemoMessage = UiSchema.TaggedEnum({
  ScrolledFrame: { id: Schema.String, top: Schema.Finite },
  ClickedAction: { label: Schema.String }
})
type AppBarsDemoMessage = typeof AppBarsDemoMessage.Type

const avatarImage = `data:image/svg+xml,${encodeURIComponent(
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><defs><linearGradient id="g" x2="1" y2="1"><stop offset="0" stop-color="#f6b26b"/><stop offset="1" stop-color="#8e7cc3"/></linearGradient></defs><rect width="32" height="32" fill="url(#g)"/><circle cx="16" cy="13" r="6" fill="#fff8"/><ellipse cx="16" cy="30" rx="11" ry="8" fill="#fff8"/></svg>`
)}`
const logoImage = `data:image/svg+xml,${encodeURIComponent(
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 160 40"><rect width="40" height="40" rx="12" fill="#6750a4"/><path d="M12 28V12l8 9 8-9v16" stroke="#fff" stroke-width="3" fill="none" stroke-linejoin="round"/><text x="50" y="27" font-family="sans-serif" font-size="18" font-weight="600" fill="#6750a4">Material</text></svg>`
)}`

const press = (label: string) => AppBarsDemoMessage.ClickedAction({ label })
const navigation = { icon: "arrow_back", label: "Back", onPress: press("Back") }
const actions = (n: number) =>
  [
    { icon: "attach_file", label: "Attach file", onPress: press("Attach file") },
    { icon: "event", label: "Event", onPress: press("Event") },
    { icon: "more_vert", label: "More options", onPress: press("More options") }
  ].slice(3 - n)

interface Live {
  readonly id: string
  readonly title: string
  readonly variant: TopAppBarVariant
  readonly behavior: TopAppBarScrollBehavior
  readonly subtitle?: string
  readonly alignment?: "center"
}

const live: ReadonlyArray<Live> = [
  { id: "live-small", title: "Small · enter always", variant: "small", behavior: "enterAlways" },
  { id: "live-medium", title: "Medium flexible", variant: "medium", behavior: "exitUntilCollapsed" },
  {
    id: "live-large",
    title: "Large flexible",
    subtitle: "Exit until collapsed",
    variant: "large",
    behavior: "exitUntilCollapsed"
  },
  { id: "live-large-center", title: "Centered", variant: "large", behavior: "pinned", alignment: "center" }
]

const frame = { width: "412px", outline: "1px solid var(--md-sys-color-outline-variant)" } as const

export const AppBarsDemo = Html.component({
  name: "AppBarsDemo",
  model: Schema.Struct({
    scroll: Schema.Record(Schema.String, TopAppBarScroll),
    bottom: BottomAppBarScroll,
    last: Schema.String
  }),
  message: AppBarsDemoMessage
}).make({
  init: () => ({ scroll: {}, bottom: initialBottomAppBarScroll, last: "" }),
  update: {
    ScrolledFrame: ($, { id, top }) => {
      const spec = live.find((l) => l.id === id)
      if (spec === undefined) {
        return $.evolve({
          bottom: (s) => scrollBottomAppBar(s, top),
          scroll: (all) => ({ ...all, [id]: scrollTopAppBar(all[id] ?? initialTopAppBarScroll, top, {}) })
        })
      }
      return $.evolve({
        scroll: (all) => ({ ...all, [id]: scrollTopAppBar(all[id] ?? initialTopAppBarScroll, top, spec) })
      })
    },
    ClickedAction: ($, { label }) => $.evolve({ last: label })
  },
  view: (h, model) => {
    // A bar as it rests after the content scrolled by `top`, clipped to its surface.
    const still = (demo: string, options: TopAppBarOptions<AppBarsDemoMessage>, top = 0) => {
      const scroll = scrollTopAppBar(initialTopAppBarScroll, top, {
        variant: options.variant,
        subtitle: options.subtitle,
        behavior: "exitUntilCollapsed"
      })
      const height = expandedHeight(options) - scroll.offset
      return h.div
        .attr("data-demo", demo)
        .style({ ...frame, height: `${height}px`, overflow: "hidden" })
        .children(TopAppBar(h, { ...options, headingLevel: 3, scroll }))
    }
    const rows = Array.from({ length: 24 }, (_, i) =>
      h.div
        .key(String(i))
        .style({
          display: "flex",
          alignItems: "center",
          gap: "16px",
          height: "72px",
          padding: "0 16px",
          color: "var(--md-sys-color-on-surface)"
        })
        .children(
          h.span.style({
            width: "40px",
            height: "40px",
            borderRadius: "50%",
            background: "var(--md-sys-color-primary-container)",
            flexShrink: "0"
          }),
          `List item ${i + 1}`
        )
    )
    return DemoPage(h, { title: "App bars" }).children(
      DemoSection(h, {
        title: "Search app bar",
        id: "app-bar-search",
        children: [
          still("search", {
            variant: "search",
            title: "Search",
            search: { placeholder: "Search messages", onPress: press("Search") },
            navigation: { icon: "menu", label: "Open navigation", onPress: press("Menu") },
            avatar: { label: "Account", image: avatarImage, onPress: press("Account") }
          }),
          still("search-center", {
            variant: "search",
            alignment: "center",
            title: "Search",
            search: { placeholder: "Search messages", onPress: press("Search") },
            navigation: { icon: "menu", label: "Open navigation", onPress: press("Menu") },
            avatar: { label: "Account", monogram: "A", onPress: press("Account") }
          }),
          still("search-inner-action", {
            variant: "search",
            title: "Search",
            search: {
              placeholder: "Search messages",
              onPress: press("Search"),
              trailing: { icon: "mic", label: "Search by voice", onPress: press("Voice") }
            },
            navigation: { icon: "menu", label: "Open navigation", onPress: press("Menu") },
            avatar: { label: "Account", monogram: "A", onPress: press("Account") }
          }),
          still("search-two-actions", {
            variant: "search",
            title: "Search",
            search: { placeholder: "Search messages", onPress: press("Search") },
            navigation: { icon: "menu", label: "Open navigation", onPress: press("Menu") },
            actions: [{ icon: "mic", label: "Search by voice", onPress: press("Voice") }],
            avatar: { label: "Account", monogram: "A", onPress: press("Account") }
          }),
          still(
            "search-scrolled",
            {
              variant: "search",
              title: "Search",
              search: { placeholder: "Search messages", onPress: press("Search") },
              navigation: { icon: "menu", label: "Open navigation", onPress: press("Menu") },
              avatar: { label: "Account", image: avatarImage, onPress: press("Account") }
            },
            120
          )
        ]
      }),
      DemoSection(h, {
        title: "Small",
        id: "app-bar-small",
        children: [
          still("small", { title: "Title", navigation, actions: actions(3) }),
          still("small-subtitle", { title: "Title", subtitle: "Subtitle", navigation, actions: actions(2) }),
          still("small-center", {
            title: "Title",
            alignment: "center",
            navigation,
            avatar: { label: "Account", image: avatarImage }
          }),
          still("small-center-subtitle", {
            title: "Title",
            subtitle: "Subtitle",
            alignment: "center",
            navigation,
            actions: actions(1)
          }),
          still("small-image", { title: "Material", image: logoImage, navigation, actions: actions(1) }),
          still("small-no-navigation", { title: "Title without navigation", actions: actions(1) }),
          still("small-filled-action", {
            title: "Title",
            navigation,
            emphasis: { icon: "edit", label: "Edit", style: "filled", onPress: press("Edit") }
          }),
          still("small-tonal-wide-action", {
            title: "Title",
            navigation,
            emphasis: { icon: "edit", label: "Edit", style: "tonal", width: "wide", onPress: press("Edit") }
          }),
          still("small-scrolled", { title: "Title", navigation, actions: actions(3) }, 120)
        ]
      }),
      DemoSection(h, {
        title: "Medium flexible",
        id: "app-bar-medium",
        children: [
          still("medium", { variant: "medium", title: "Title", navigation, actions: actions(1) }),
          still("medium-subtitle", {
            variant: "medium",
            title: "Title",
            subtitle: "Subtitle",
            navigation,
            actions: actions(2)
          }),
          still("medium-center", {
            variant: "medium",
            title: "Title",
            subtitle: "Subtitle",
            alignment: "center",
            navigation,
            actions: actions(1)
          }),
          still("medium-scrolled-half", { variant: "medium", title: "Title", navigation, actions: actions(1) }, 24),
          still("medium-scrolled", { variant: "medium", title: "Title", navigation, actions: actions(1) }, 200)
        ]
      }),
      DemoSection(h, {
        title: "Large flexible",
        id: "app-bar-large",
        children: [
          still("large", { variant: "large", title: "Title", navigation, actions: actions(1) }),
          still("large-subtitle", {
            variant: "large",
            title: "Title",
            subtitle: "Subtitle",
            navigation,
            actions: actions(3)
          }),
          still("large-center", {
            variant: "large",
            title: "Title",
            subtitle: "Subtitle",
            alignment: "center",
            navigation,
            avatar: { label: "Account", monogram: "A" }
          }),
          still(
            "large-scrolled-half",
            {
              variant: "large",
              title: "Title",
              subtitle: "Subtitle",
              navigation,
              actions: actions(1)
            },
            44
          ),
          still(
            "large-scrolled",
            {
              variant: "large",
              title: "Title",
              subtitle: "Subtitle",
              navigation,
              actions: actions(1)
            },
            200
          )
        ]
      }),
      DemoSection(h, {
        title: "Scrolling",
        id: "app-bar-live",
        children: live.map((spec) =>
          h.div
            .key(spec.id)
            .attr("data-demo", spec.id)
            .style({ ...frame, height: "480px", overflowY: "auto", position: "relative" })
            .on("scroll", ({ top }) => AppBarsDemoMessage.ScrolledFrame({ id: spec.id, top }))
            .children(
              TopAppBar(h, {
                variant: spec.variant,
                title: spec.title,
                subtitle: spec.subtitle,
                alignment: spec.alignment,
                headingLevel: 3,
                navigation,
                actions: actions(spec.variant === "small" ? 2 : 1),
                scroll: model.scroll[spec.id] ?? initialTopAppBarScroll
              }),
              ...rows
            )
        )
      }),
      DemoSection(h, {
        title: "Bottom app bar",
        id: "bottom-app-bar",
        children: [
          ...[1, 2, 3, 4].map((n) =>
            h.div
              .attr("data-demo", `bottom-${n}`)
              .style(frame)
              .children(
                BottomAppBar(h, {
                  key: `bottom-${n}`,
                  label: "Note actions",
                  actions: [
                    { icon: "check_box", label: "New list", onPress: press("New list") },
                    { icon: "brush", label: "New drawing", onPress: press("New drawing") },
                    { icon: "mic", label: "New voice note", onPress: press("New voice note") },
                    { icon: "image", label: "New image note", onPress: press("New image note") }
                  ].slice(0, n),
                  fab: { icon: "edit", label: "New note", onPress: press("New note") }
                })
              )
          ),
          h.div
            .attr("data-demo", "bottom-no-fab")
            .style(frame)
            .children(
              BottomAppBar(h, {
                key: "bottom-no-fab",
                label: "Note actions",
                actions: [
                  { icon: "check_box", label: "New list", onPress: press("New list") },
                  { icon: "brush", label: "New drawing", disabled: true }
                ]
              })
            ),
          h.div
            .attr("data-demo", "bottom-live")
            .style({ ...frame, height: "480px", overflowY: "auto" })
            .on("scroll", ({ top }) => AppBarsDemoMessage.ScrolledFrame({ id: "bottom-live", top }))
            .children(
              TopAppBar(h, {
                title: "Hide on scroll",
                headingLevel: 3,
                navigation,
                scroll: model.scroll["bottom-live"] ?? initialTopAppBarScroll
              }),
              ...rows,
              BottomAppBar(h, {
                key: "bottom-live",
                label: "Note actions",
                actions: [
                  { icon: "check_box", label: "New list", onPress: press("New list") },
                  { icon: "brush", label: "New drawing", onPress: press("New drawing") },
                  { icon: "mic", label: "New voice note", onPress: press("New voice note") }
                ],
                fab: { icon: "add", label: "New note", onPress: press("New note") },
                hidden: model.bottom.hidden
              })
            )
        ]
      }),
      h.p.attr("role", "status").children(model.last === "" ? "No action yet" : `Pressed ${model.last}`)
    )
  }
})

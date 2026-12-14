import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { AdaptiveDialog } from "@nmnmcc/material/adaptive/AdaptiveDialog"
import { AdaptiveMenu } from "@nmnmcc/material/adaptive/AdaptiveMenu"
import { Adaptive, type MediumPanes } from "@nmnmcc/material/adaptive/Breakpoint"
import { FeedLayout } from "@nmnmcc/material/adaptive/FeedLayout"
import { PaneExpansionAnchor } from "@nmnmcc/material/adaptive/PaneExpansion"
import { ListDetailPaneScaffold } from "@nmnmcc/material/adaptive/ListDetailPaneScaffold"
import {
  type NavigationSuiteDestination,
  NavigationSuiteScaffold
} from "@nmnmcc/material/adaptive/NavigationSuiteScaffold"
import { SupportingPaneScaffold } from "@nmnmcc/material/adaptive/SupportingPaneScaffold"
import { Button } from "@nmnmcc/material/Button"
import { Card } from "@nmnmcc/material/Card"
import { InteractiveList, List, ListItem, ListItemButton } from "@nmnmcc/material/List"
import { TopAppBar } from "@nmnmcc/material/TopAppBar"
import { className } from "@nmnmcc/material/Typography"
import { DemoPage, DemoSection } from "./DemoPage.ts"

const AdaptiveDemoMessage = UiSchema.TaggedEnum({
  SelectedPage: { suite: Schema.String, page: Schema.String },
  PressedFab: { suite: Schema.String },
  OpenedMail: { suite: Schema.String, id: Schema.String },
  ClickedBack: { suite: Schema.String },
  OpenedInfo: { suite: Schema.String },
  ClosedInfo: { suite: Schema.String },
  ResizedPanes: { suite: Schema.String, expansion: PaneExpansionAnchor },
  ChangedSortMenu: { open: Schema.Boolean },
  PickedSort: { order: Schema.String },
  ClickedNewEvent: {},
  ClosedDialog: {},
  SavedEvent: {}
})

const destinations: ReadonlyArray<NavigationSuiteDestination> = [
  { value: "inbox", label: "Inbox", icon: "inbox", badge: "3", badgeLabel: "3 unread" },
  { value: "chat", label: "Chat", icon: "chat_bubble" },
  { value: "meet", label: "Meet", icon: "videocam" },
  { value: "settings", label: "Settings", icon: "settings" }
]

const mails = [
  { id: "lunch", from: "Ali Connors", subject: "Lunch this week?" },
  { id: "report", from: "Sandra Adams", subject: "Quarterly report" },
  { id: "trip", from: "Trevor Hansen", subject: "Weekend trip photos" }
]

// A scaffold fills the frame it is given; the frame stands in for the window.
const frame = <M>(h: Html.H<M>, demo: string) =>
  h.div.attr("data-demo", demo).style({
    inlineSize: "100%",
    blockSize: "480px",
    overflow: "hidden",
    border: "1px solid var(--md-sys-color-outline-variant)",
    borderRadius: "var(--md-sys-shape-corner-medium)"
  })

export const AdaptiveDemo = Html.component({
  name: "AdaptiveDemo",
  model: Schema.Struct({
    pages: Schema.Record(Schema.String, Schema.String),
    mails: Schema.Record(Schema.String, Schema.NullOr(Schema.String)),
    info: Schema.Record(Schema.String, Schema.Boolean),
    widths: Schema.Record(Schema.String, PaneExpansionAnchor),
    editing: Schema.Boolean,
    sorting: Schema.Boolean,
    log: Schema.String
  }),
  message: AdaptiveDemoMessage
}).make({
  init: () => ({ pages: {}, mails: {}, info: {}, widths: {}, editing: false, sorting: false, log: "" }),
  update: {
    SelectedPage: ($, { page, suite }) => $.evolve({ pages: (pages) => ({ ...pages, [suite]: page }) }),
    PressedFab: ($, { suite }) => $.evolve({ log: `Pressed the FAB of ${suite}` }),
    OpenedMail: ($, { id, suite }) => $.evolve({ mails: (open) => ({ ...open, [suite]: id }) }),
    ClickedBack: ($, { suite }) => $.evolve({ mails: (open) => ({ ...open, [suite]: null }) }),
    OpenedInfo: ($, { suite }) => $.evolve({ info: (open) => ({ ...open, [suite]: true }) }),
    ClosedInfo: ($, { suite }) => $.evolve({ info: (open) => ({ ...open, [suite]: false }) }),
    ResizedPanes: ($, { suite, expansion }) => $.evolve({ widths: (widths) => ({ ...widths, [suite]: expansion }) }),
    ChangedSortMenu: ($, { open }) => $.evolve({ sorting: open }),
    PickedSort: ($, { order }) => $.evolve({ sorting: false, log: `Sorted by ${order}` }),
    ClickedNewEvent: ($) => $.evolve({ editing: true }),
    ClosedDialog: ($) => $.evolve({ editing: false, log: "Closed the dialog" }),
    SavedEvent: ($) => $.evolve({ editing: false, log: "Saved the event" })
  },
  view: (h, model) => {
    // One medium layout for the suite and the panes inside it, as `MediumPanes` asks.
    const inbox = (suite: string, medium: MediumPanes) =>
      ListDetailPaneScaffold(h, {
        key: `${suite}-mail`,
        selected: model.mails[suite] ?? null,
        medium,
        onBack: AdaptiveDemoMessage.ClickedBack({ suite }),
        listLabel: "Inbox",
        detailLabel: "Mail",
        resizable: true,
        expansion: model.widths[suite] ?? null,
        onResize: (expansion) => AdaptiveDemoMessage.ResizedPanes({ suite, expansion }),
        extraOpen: model.info[suite] === true,
        extraLabel: "Details",
        onCloseExtra: AdaptiveDemoMessage.ClosedInfo({ suite }),
        extra: (pane) => {
          const mail = mails.find((candidate) => candidate.id === model.mails[suite])
          return [
            pane.sheet ? null : TopAppBar(h, { title: "Details", navigation: pane.back, headingLevel: 3 }),
            h.p
              .class(className("bodyLarge"))
              .children(mail === undefined ? "No mail selected." : `Sent by ${mail.from}`)
          ]
        },
        list: (pane) => [
          InteractiveList(h, {
            key: `${suite}-inbox`,
            props: { items: mails },
            view: (list) =>
              List(h, { element: list.list(h.ul), label: "Inbox" }).children(
                mails.map((mail) =>
                  ListItemButton(h, {
                    element: list.item(h.button, mail),
                    headline: mail.from,
                    supportingText: mail.subject,
                    selected: pane.selected === mail.id,
                    onPress: AdaptiveDemoMessage.OpenedMail({ suite, id: mail.id })
                  }).key(mail.id)
                )
              )
          })
        ],
        detail: (id, pane) => {
          const mail = mails.find((candidate) => candidate.id === id)
          return [
            TopAppBar(h, {
              title: mail?.subject ?? "",
              navigation: pane.back,
              actions: [{ icon: "info", label: "Details", onPress: AdaptiveDemoMessage.OpenedInfo({ suite }) }],
              headingLevel: 3
            }),
            h.p.class(className("bodyLarge")).children(`From ${mail?.from ?? ""}`)
          ]
        },
        placeholder: [h.p.class(className("bodyLarge")).children("Select a mail to read it.")]
      })
    const suite = (id: string, medium: MediumPanes) =>
      NavigationSuiteScaffold(h, {
        key: id,
        props: {
          label: "Mail",
          value: model.pages[id] ?? "inbox",
          destinations,
          fab: { icon: "edit", label: "Compose" },
          medium,
          expandFrom: "extraLarge"
        },
        slots: {
          content:
            (model.pages[id] ?? "inbox") === "inbox"
              ? inbox(id, medium)
              : h.p.class(className("bodyLarge")).children(`Showing ${model.pages[id] ?? "inbox"}`)
        },
        onEmit: {
          RequestedSelect: ({ value }) => AdaptiveDemoMessage.SelectedPage({ suite: id, page: value }),
          PressedFab: () => AdaptiveDemoMessage.PressedFab({ suite: id })
        }
      })
    return DemoPage(h, { title: "Adaptive layouts" }).children(
      Adaptive(h, {
        key: "breakpoint",
        view: (adaptive) =>
          h.p
            .class(className("bodyLarge"))
            .attr("data-demo", "breakpoint")
            .children(`This window is ${adaptive.breakpoint}.`)
      }),
      DemoSection(h, {
        title: "Navigation suite with list-detail panes",
        children: [frame(h, "navigation-suite").children(suite("suite", "single"))]
      }),
      DemoSection(h, {
        title: "Two panes and a bar in medium windows",
        children: [frame(h, "navigation-suite-bar").children(suite("suite-bar", "split"))]
      }),
      DemoSection(h, {
        title: "Supporting pane",
        children: [
          frame(h, "supporting-pane").children(
            SupportingPaneScaffold(h, {
              key: "supporting",
              supportingLabel: "Up next",
              resizable: true,
              main: [
                h.h3.class(className("headlineSmall")).children("Sunrise over the bay"),
                h.p.class(className("bodyLarge")).children("A time-lapse from the end of the pier.")
              ],
              supporting: [
                h.h3.class(className("titleMedium")).children("Up next"),
                List(h, { label: "Up next" }).children(
                  ["Low tide", "Harbour lights", "Fog bank"].map((title) => ListItem(h, { headline: title }).key(title))
                )
              ]
            })
          )
        ]
      }),
      DemoSection(h, {
        title: "Feed",
        children: [
          h.div
            .attr("data-demo", "feed")
            .style({ inlineSize: "100%" })
            .children(
              FeedLayout(h, {
                minItemWidth: 240,
                label: "Stories",
                items: ["Tides", "Dunes", "Fjords", "Reefs", "Glaciers"].map((story) =>
                  Card(h, { variant: "filled" })
                    .key(story)
                    .style({ padding: "16px", minBlockSize: "96px" })
                    .children(h.h3.class(className("titleMedium")).children(story))
                )
              })
            )
        ]
      }),
      DemoSection(h, {
        title: "Adaptive menu",
        children: [
          h.div.attr("data-demo", "menu").children(
            AdaptiveMenu(h, {
              key: "sort",
              open: model.sorting,
              label: "Sort by",
              trigger: Button(h, { label: "Sort", icon: "sort", color: "tonal" }),
              items: [
                { value: "date", label: "Date", icon: "calendar_today" },
                { value: "sender", label: "Sender", icon: "person" },
                { value: "size", label: "Size", icon: "straighten", supportingText: "Largest first" }
              ],
              onOpenChange: (open) => AdaptiveDemoMessage.ChangedSortMenu({ open }),
              onPick: (order) => AdaptiveDemoMessage.PickedSort({ order })
            })
          )
        ]
      }),
      DemoSection(h, {
        title: "Adaptive dialog",
        children: [
          Button(h, { label: "New event", onPress: AdaptiveDemoMessage.ClickedNewEvent() }).attr(
            "data-demo",
            "open-dialog"
          ),
          AdaptiveDialog(h, {
            key: "event",
            open: model.editing,
            headline: "New event",
            content: [h.p.class(className("bodyMedium")).children("Pick a time and invite people.")],
            confirm: { label: "Save", onPress: AdaptiveDemoMessage.SavedEvent() },
            dismiss: { label: "Cancel" },
            onClose: AdaptiveDemoMessage.ClosedDialog()
          })
        ]
      }),
      h.p.attrs({ role: "status", "data-demo": "log" }).children(model.log)
    )
  }
})

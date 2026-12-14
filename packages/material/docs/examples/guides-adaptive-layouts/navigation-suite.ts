import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import type { MediumPanes } from "@nmnmcc/material/adaptive/Breakpoint"
import { ListDetailPaneScaffold } from "@nmnmcc/material/adaptive/ListDetailPaneScaffold"
import { NavigationSuiteScaffold } from "@nmnmcc/material/adaptive/NavigationSuiteScaffold"
import { PaneExpansionAnchor } from "@nmnmcc/material/adaptive/PaneExpansion"
import { List, ListItemButton } from "@nmnmcc/material/List"
import { TopAppBar } from "@nmnmcc/material/TopAppBar"
import { className } from "@nmnmcc/material/Typography"

const Message = UiSchema.TaggedEnum({
  SelectedPage: { page: Schema.String },
  OpenedMail: { id: Schema.String },
  ClickedBack: {},
  ClickedCompose: {},
  ResizedPanes: { expansion: PaneExpansionAnchor }
})

const mails = [
  { id: "lunch", from: "Ali Connors", subject: "Lunch this week?" },
  { id: "report", from: "Sandra Adams", subject: "Quarterly report" },
  { id: "trip", from: "Trevor Hansen", subject: "Weekend trip photos" }
]

// One value for the suite and the panes inside it: a rail beside one pane.
const medium: MediumPanes = "single"

export const Example = Html.component({
  name: "AdaptiveNavigationSuiteExample",
  model: Schema.Struct({
    page: Schema.String,
    open: Schema.NullOr(Schema.String),
    composed: Schema.Finite,
    // The pane width the reader chose, kept as the site asks for list-detail.
    expansion: Schema.NullOr(PaneExpansionAnchor)
  }),
  message: Message
}).make({
  init: () => ({ page: "inbox", open: null, composed: 0, expansion: null }),
  update: {
    SelectedPage: ($, { page }) => $.evolve({ page: () => page }),
    OpenedMail: ($, { id }) => $.evolve({ open: () => id }),
    ClickedBack: ($) => $.evolve({ open: () => null }),
    ClickedCompose: ($) => $.evolve({ composed: (n) => n + 1 }),
    ResizedPanes: ($, { expansion }) => $.evolve({ expansion: () => expansion })
  },
  view: (h, model) =>
    // The scaffold fills its container: give it a height, as a window would.
    h.div.style({ display: "block", width: "100%", height: "480px" }).children(
      NavigationSuiteScaffold(h, {
        props: {
          label: "Mail",
          value: model.page,
          medium,
          expandFrom: "extraLarge",
          destinations: [
            { value: "inbox", label: "Inbox", icon: "inbox", badge: "3", badgeLabel: "3 unread" },
            { value: "chat", label: "Chat", icon: "chat_bubble" },
            { value: "meet", label: "Meet", icon: "videocam" }
          ],
          fab: { icon: "edit", label: "Compose" }
        },
        slots: {
          content:
            model.page === "inbox"
              ? ListDetailPaneScaffold(h, {
                  selected: model.open,
                  medium,
                  onBack: Message.ClickedBack(),
                  listLabel: "Inbox",
                  detailLabel: "Mail",
                  resizable: true,
                  expansion: model.expansion,
                  onResize: (expansion) => Message.ResizedPanes({ expansion }),
                  list: (pane) => [
                    List(h, { label: "Inbox" }).children(
                      mails.map((mail) =>
                        ListItemButton(h, {
                          headline: mail.from,
                          supportingText: mail.subject,
                          selected: pane.selected === mail.id,
                          onPress: Message.OpenedMail({ id: mail.id })
                        }).key(mail.id)
                      )
                    )
                  ],
                  detail: (id, pane) => [
                    TopAppBar(h, {
                      title: mails.find((mail) => mail.id === id)?.subject ?? "",
                      navigation: pane.back,
                      headingLevel: 3
                    }),
                    h.p.class(className("bodyLarge")).children(`Composed ${model.composed} so far.`)
                  ],
                  placeholder: [h.p.class(className("bodyLarge")).children("Select a mail to read it.")]
                })
              : h.p.class(className("bodyLarge")).children(`Showing ${model.page}`)
        },
        onEmit: {
          RequestedSelect: ({ value }) => Message.SelectedPage({ page: value }),
          PressedFab: () => Message.ClickedCompose()
        }
      })
    )
})
